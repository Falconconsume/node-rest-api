import { extname } from 'path';
import { isEmpty } from 'lodash';
import { Response } from 'express';
import * as gravatar from 'gravatar';
import { diskStorage } from 'multer';
import {
  Controller,
  Post,
  Body,
  ConflictException,
  UnauthorizedException,
  UseGuards,
  Res,
  Get,
  Req,
  Patch,
  Param,
  NotFoundException,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';

import { UsersService } from './users.service';
import { AuthGuard } from 'src/guards/auth.guard';
import { LoginUserDto } from 'src/users/dto/login-user.dto';
import { CreateUserDto } from 'src/users/dto/create-user.dto';
import { VerificationUserDto } from 'src/users/dto/verification-user.dto';
import { UpdateUserSubscription } from 'src/users/dto/update-user-subscription';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post('/register')
  registerUser(@Body() data: CreateUserDto) {
    const user = this.usersService.getUserByEmail(data.email);

    const avatarUrl = gravatar.url(data.email, { s: '200', d: 'retro' }, true);

    if (isEmpty(user)) {
      throw new ConflictException('User with this email is already exists');
    }

    return this.usersService.createUser(data, avatarUrl);
  }

  @Post('/login')
  async loginUser(
    @Body() data: LoginUserDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const user = await this.usersService.getUserByEmail(data.email);

    if (isEmpty(user)) {
      throw new UnauthorizedException('The user with this email was not found');
    }

    const result = await this.usersService.loginUser(data, user, response);

    return response.status(200).json(result);
  }

  @UseGuards(AuthGuard)
  @Post('/logout')
  async logout(@Body() data, @Res() response) {
    const user = await this.usersService.getUserByEmail(data.email);

    if (isEmpty(user)) {
      throw new UnauthorizedException('The user with this email was not found');
    }

    response.clearCookie('jwtToken', {
      httpOnly: true,
      secure: true,
      sameSite: 'strict',
      path: '/',
    });
  }

  @UseGuards(AuthGuard)
  @Get('/current')
  async getCurrentUser(@Req() req: Request) {
    if (isEmpty(req['user'])) {
      throw new UnauthorizedException("The user doesn't exist");
    }
    return req['user'];
  }

  @UseGuards(AuthGuard)
  @Get('')
  async getUsers() {
    return this.usersService.getUsers();
  }

  @UseGuards(AuthGuard)
  @Patch(':id')
  async changeUserSubscription(
    @Param('id') id: string,
    @Body() data: UpdateUserSubscription,
  ) {
    const user = this.usersService.getUserById(id);

    if (isEmpty(user)) {
      throw new NotFoundException('The user with this id was not found');
    }

    return this.usersService.changeUserSubscription(id, data);
  }

  @UseGuards(AuthGuard)
  @Patch('upload/file')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './uploads',
        filename: (req, file, callback) => {
          const ext = extname(file.originalname);
          callback(null, `${req['user']['email']}${ext}`);
        },
      }),
    }),
  )
  uploadFile(@UploadedFile() file: Express.Multer.File, @Req() req) {
    return this.usersService.changeUserAvatar(file.filename, req['user']);
  }

  @Get('verify/:verificationToken')
  async getVerificationToken(
    @Param('verificationToken') verificationToken: string,
  ) {
    const user =
      await this.usersService.getUserByVerificationToken(verificationToken);

    if (isEmpty(user)) {
      throw new NotFoundException("The verificationToken doesn't exist");
    }

    return this.usersService.verificationAction(user);
  }

  @Post('verify')
  async sendVerificationEmail(@Body() data: VerificationUserDto) {
    const user = await this.usersService.getUserByEmail(data.email);

    if (isEmpty(user)) {
      throw new UnauthorizedException("The user doesn't exist");
    }

    if (user.verify) {
      throw new BadRequestException('Verification has already been passed');
    }

    return this.usersService.verifyEmail(
      user.email,
      user.verificationToken || '',
    );
  }
}

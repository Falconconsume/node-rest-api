import * as bcrypt from 'bcrypt';
import { Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import * as sgMail from '@sendgrid/mail';
import { JwtService } from '@nestjs/jwt';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { LoginUserDto } from 'src/users/dto/login-user.dto';
import { CreateUserDto } from 'src/users/dto/create-user.dto';
import { UpdateUserSubscription } from 'src/users/dto/update-user-subscription';

import { User } from '../../generated/prisma';
import environments from 'src/enviroments/env';

const verifyEmail = async (email: string, verifyToken: string) => {
  const msg = {
    to: email,
    from: 'olko4455@gmail.com',
    subject: 'Sending with oleg Sokil for Fun',
    text: 'and easy to do anywhere, even with Node.js',
    html: `<a href="${environments.APP_ORIGIN}/users/verify/${verifyToken}">Click here to verify your email</a>`,
  };

  try {
    const result = await sgMail.send(msg);
    return result;
  } catch (error) {
    throw error;
  }
};

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  getUserByEmail(userEmail: string) {
    return this.prisma.user.findUnique({ where: { email: userEmail } });
  }

  getUserById(id: string) {
    return this.prisma.user.findUnique({ where: { id: id } });
  }

  getUserByVerificationToken(verificationToken: string) {
    return this.prisma.user.findFirst({ where: { verificationToken } });
  }

  async verifyEmail(email: string, verifyToken: string) {
    const msg = {
      to: email,
      from: 'olko4455@gmail.com',
      subject: 'Sending with oleg Sokil for Fun',
      text: 'and easy to do anywhere, even with Node.js',
      html: `<a href="${environments.APP_ORIGIN}/users/verify/${verifyToken}">Click here to verify your email</a>`,
    };

    try {
      const result = await sgMail.send(msg);
      return result;
    } catch (error) {
      throw error;
    }
  }

  async createUser({ email, password }: CreateUserDto, avatarUrl: string) {
    const salt = await bcrypt.genSalt(Number(environments.SALT_PASSWORD));

    const hashedPassword = bcrypt.hashSync(password, salt);

    const verificationToken = uuidv4();

    await this.verifyEmail(email, verificationToken);

    return this.prisma.user.create({
      data: {
        avatarUrl,
        email: email,
        verificationToken,
        password: hashedPassword,
      },
    });
  }

  async loginUser({ password }: LoginUserDto, user: User, response: Response) {
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid password');
    }

    if (!user.verify) {
      throw new UnauthorizedException("User wasn't verified");
    }

    const payload = { id: user.id, email: user.email };

    const accessToken = this.jwtService.sign(payload, { expiresIn: '1h' });
    const refreshToken = this.jwtService.sign(payload, { expiresIn: '7d' });

    response.cookie('jwtToken', accessToken, {
      httpOnly: true,
      secure: true,
      sameSite: 'strict',
      path: '/',
    });

    return { access_token: accessToken, refresh_token: refreshToken };
  }

  async getUsers() {
    return this.prisma.user.findMany();
  }

  async changeUserSubscription(id: string, data: UpdateUserSubscription) {
    return this.prisma.user.update({ where: { id: id }, data });
  }

  async changeUserAvatar(filename: string, user: User) {
    return this.prisma.user.update({
      where: { id: user.id },
      data: {
        avatarUrl: `${environments.DOWNLOAD_FILE_ORIGIN}/${filename}`,
      },
    });
  }

  async verificationAction(user: User) {
    return this.prisma.user.update({
      where: { id: user.id },
      data: { verificationToken: null, verify: true },
    });
  }
}

import { isEmpty } from 'lodash';
import {
  Controller,
  Get,
  NotFoundException,
  Param,
  Post,
  Body,
  Delete,
  Put,
  BadRequestException,
  Patch,
  UseGuards,
  Query,
} from '@nestjs/common';

import { AuthGuard } from 'src/guards/auth.guard';
import { ContactsService } from './contacts.service';
import { CreateContactDto } from 'src/contacts/dto/create-contact.dto';
import { UpdateContactDto } from 'src/contacts/dto/update-contact.dto';
import { GetContactsInterfaceQuery } from 'src/contacts/dto/get-contact-pagination-queries';

@Controller('contacts')
export class ContactsController {
  constructor(private readonly contactsService: ContactsService) {}

  @Get()
  getAllContacts(@Query() query: GetContactsInterfaceQuery) {
    return this.contactsService.getAll(query);
  }

  @Get(':id')
  async getById(@Param('id') id: string) {
    try {
      return await this.contactsService.getById(id);
    } catch (error) {
      throw new NotFoundException('Contact not found');
    }
  }

  @Post()
  @UseGuards(AuthGuard)
  createContact(@Body() data: CreateContactDto) {
    return this.contactsService.create(data);
  }

  @Delete(':id')
  @UseGuards(AuthGuard)
  async deleteContact(@Param('id') id: string) {
    return this.contactsService.delete(id);
  }

  @Put(':id')
  @UseGuards(AuthGuard)
  async updateContact(@Param('id') id: string, @Body() data: UpdateContactDto) {
    if (isEmpty(data)) {
      throw new BadRequestException('Body must have at least one field');
    }

    try {
      return await this.contactsService.update(id, data);
    } catch (error) {
      throw new BadRequestException('Contact not found');
    }
  }

  @Patch(':contactId/favorite')
  @UseGuards(AuthGuard)
  async favoriteContactUpdate(
    @Param('contactId') id: string,
    @Body() data: UpdateContactDto,
  ) {
    try {
      return await this.contactsService.updateFavorite(id, data);
    } catch (error) {
      throw new NotFoundException('Contact not found');
    }
  }
}

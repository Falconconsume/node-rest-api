import { Injectable } from '@nestjs/common';

import { PrismaService } from 'src/prisma/prisma.service';
import { CreateContactDto } from 'src/contacts/dto/create-contact.dto';
import { UpdateContactDto } from 'src/contacts/dto/update-contact.dto';
import { GetContactsInterfaceQuery } from 'src/contacts/dto/get-contact-pagination-queries';

@Injectable()
export class ContactsService {
  constructor(private readonly prisma: PrismaService) {}

  async getAll(query: GetContactsInterfaceQuery) {
    const { page, limit, favorite } = query;

    const [data, totalCount] = await Promise.all([
      this.prisma.contact.findMany({
        where: { favorite },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.contact.count(),
    ]);

    return {
      data,
      totalCount,
    };
  }

  async getById(id: string) {
    return this.prisma.contact.findUnique({ where: { id } });
  }

  async create(data: CreateContactDto) {
    return this.prisma.contact.create({ data: { ...data, favorite: true } });
  }

  async delete(id: string) {
    return this.prisma.contact.delete({ where: { id } });
  }

  async update(id: string, data: UpdateContactDto) {
    return this.prisma.contact.update({ where: { id }, data });
  }

  async updateFavorite(id: string, data: UpdateContactDto) {
    return this.prisma.contact.update({
      where: { id },
      data: { favorite: data.favorite },
    });
  }
}

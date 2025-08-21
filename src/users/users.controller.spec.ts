import { JwtService } from '@nestjs/jwt';
import { Response } from 'express';
import * as bcrypt from 'bcrypt';
import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from './users.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { UsersController } from 'src/users/users.controller';

describe('UsersService', () => {
  let service: UsersService;
  let prismaService: PrismaService;
  let jwtService: JwtService;
  let controller: UsersController;

  const mockPassword = 'Mama06810596.6';
  const hashedPassword = bcrypt.hashSync(mockPassword, 10);

  const mockUser: {
    id: string;
    email: string;
    password: string;
    subscription: 'pro';
    avatarUrl: string | null;
  } = {
    id: '1231321',
    email: 'olko4455123@gmail.com',
    password: hashedPassword,
    subscription: 'pro',
    avatarUrl: 'https://avatars0.githubusercontent.com/u/10000x100',
  };

  const loginDto = {
    email: 'olko4455123@gmail.com',
    password: mockPassword,
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [
        UsersService,
        {
          provide: PrismaService,
          useValue: {
            user: {
              findUnique: jest.fn(),
              create: jest.fn(),
              update: jest.fn(),
            },
          },
        },
        {
          provide: JwtService,
          useValue: {
            sign: jest.fn().mockReturnValue('mock-token'),
            verify: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<UsersController>(UsersController);
    service = module.get<UsersService>(UsersService);
    prismaService = module.get<PrismaService>(PrismaService);
    jwtService = module.get<JwtService>(JwtService);

    (prismaService.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
  });

  it('should login user successfully', async () => {
    const mockResponse = {
      cookie: jest.fn().mockReturnThis(),
      req: {
        secret: 'test-secret',
      },
    } as unknown as Response;

    jest.spyOn(bcrypt, 'compare').mockResolvedValue(true as never);

    const result = await service.loginUser(loginDto, mockUser, mockResponse);

    expect(bcrypt.compare).toHaveBeenCalledWith(mockPassword, hashedPassword);
    expect(result).toHaveProperty('access_token');
    expect(result.access_token).toBeDefined();
    expect(mockResponse.cookie).toHaveBeenCalledWith(
      'jwtToken',
      'mock-token',
      expect.any(Object),
    );
  });

  it('should return 200 status on successful login', async () => {
    const mockResponse = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
      cookie: jest.fn().mockReturnThis(),
    } as unknown as Response;

    const mockResult = {
      access_token: 'mock-token',
      refresh_token: 'mock-token',
    };

    jest.spyOn(service, 'loginUser').mockResolvedValue(mockResult);

    await controller.loginUser(loginDto, mockResponse);

    expect(mockResponse.status).toHaveBeenCalledWith(200);
    expect(mockResponse.json).toHaveBeenCalledWith(mockResult);
  });
});

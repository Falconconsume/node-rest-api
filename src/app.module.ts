import { join } from 'path';
import { Module, Global } from '@nestjs/common';
import { ServeStaticModule } from '@nestjs/serve-static';
import { ContactsModule } from './contacts/contacts.module';
import { UsersModule } from './users/users.module';
import { JwtModule } from '@nestjs/jwt';
import environments from 'src/enviroments/env';

@Global()
@Module({
  imports: [
    JwtModule.register({
      global: true,
      secret: environments.JWT_SECRET,
      signOptions: { expiresIn: '2h' },
    }),
    ServeStaticModule.forRoot({
      rootPath: join(__dirname, '..', 'uploads'),
      serveRoot: '/uploads',
    }),
    ContactsModule,
    UsersModule,
  ],
  providers: [],
})
export class AppModule {}

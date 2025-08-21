import * as sgMail from '@sendgrid/mail';
import * as process from 'node:process';

const environments = {
  PORT: process.env.PORT || 3000,
  DATABASE_URL: process.env.DATABASE_URL,
  SALT_PASSWORD: process.env.SALT_PASSWORD || 10,
  JWT_SECRET: process.env.JWT_SECRET || '123',
  DOWNLOAD_FILE_ORIGIN: process.env.ORIGIN_DOWNLOAD_FILES,
  APP_ORIGIN: process.env.APP_ORIGIN,
  SEND_MAILER_TOKEN: process.env.SEND_MAILER_TOKEN || '',
};

sgMail.setApiKey(environments.SEND_MAILER_TOKEN);

export default environments;

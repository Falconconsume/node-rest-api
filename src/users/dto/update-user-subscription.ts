import { IsEnum } from 'class-validator';

export enum SubscriptionType {
  STARTER = 'starter',
  PRO = 'pro',
  BUSINESS = 'business',
}

export class UpdateUserSubscription {
  @IsEnum(SubscriptionType, {
    message: 'subscription must be one of: starter, pro, business',
  })
  subscription: SubscriptionType;
}

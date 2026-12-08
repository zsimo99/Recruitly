import { IsEmail, IsNotEmpty, IsString, MinLength } from 'class-validator';

export class RegisterCandidateDto {
  @IsString() @IsNotEmpty() name: string;
  @IsEmail() email: string;
  @IsString() @MinLength(8) password: string;
}

export class RegisterCompanyDto extends RegisterCandidateDto {
  @IsString() @IsNotEmpty() companyName: string;
}

export class LoginDto {
  @IsEmail() email: string;
  @IsString() @IsNotEmpty() password: string;
}

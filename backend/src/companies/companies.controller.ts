import { Body, Controller, Get, NotFoundException, Param, ParseUUIDPipe, Patch, Query } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsIn } from 'class-validator';
import { Repository } from 'typeorm';
import { Role, Roles } from '../common/roles.js';
import { MailService } from '../mail/mail.service.js';
import { User } from '../users/user.entity.js';
import { Company, CompanyStatus } from './company.entity.js';

class ReviewCompanyDto {
  @IsIn([CompanyStatus.Approved, CompanyStatus.Rejected]) status: CompanyStatus.Approved | CompanyStatus.Rejected;
}

/** Platform admin: review company sign-ups. */
@Controller('admin/companies')
@Roles(Role.Admin)
export class CompaniesController {
  constructor(
    @InjectRepository(Company) private readonly companies: Repository<Company>,
    @InjectRepository(User) private readonly users: Repository<User>,
    private readonly mail: MailService,
  ) {}

  @Get()
  list(@Query('status') status?: CompanyStatus) {
    const where = Object.values(CompanyStatus).includes(status!) ? { status } : {};
    return this.companies.find({ where, relations: { users: true }, order: { createdAt: 'DESC' } });
  }

  @Patch(':id')
  async review(@Param('id', ParseUUIDPipe) id: string, @Body() dto: ReviewCompanyDto) {
    const company = await this.companies.findOneBy({ id });
    if (!company) throw new NotFoundException();
    if (company.status === dto.status) return company;
    company.status = dto.status;
    await this.companies.save(company);

    const approved = dto.status === CompanyStatus.Approved;
    const owners = await this.users.findBy({ companyId: id, role: Role.Company });
    await Promise.all(
      owners.map((o) =>
        this.mail.send(
          o.email,
          approved ? `${company.name} is approved on HireFlow` : `Your HireFlow company registration`,
          approved
            ? `Hi ${o.name},\n\n${company.name} has been approved. You can now post jobs and review candidates.\n\n— HireFlow`
            : `Hi ${o.name},\n\nUnfortunately ${company.name} was not approved on HireFlow.\n\n— HireFlow`,
        ),
      ),
    );
    return company;
  }
}

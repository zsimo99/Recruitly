import { Controller, Get } from '@nestjs/common';
import { Public } from '../common/roles.js';
import { DEMO_ACCOUNTS, DEMO_PASSWORD } from './demo.data.js';
import { demoEnabled } from './demo.service.js';

@Controller('demo')
export class DemoController {
  /** Tells the frontend whether to offer one-click demo logins, and with which accounts. */
  @Public() @Get()
  info() {
    return demoEnabled() ? { enabled: true, password: DEMO_PASSWORD, accounts: DEMO_ACCOUNTS } : { enabled: false };
  }
}

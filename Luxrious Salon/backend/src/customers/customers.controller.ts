import { Controller, Get, Param, Query } from '@nestjs/common';
import { AdminAuth } from '../auth/decorators';
import { ParseIdPipe } from '../common/http/parse-id.pipe';
import { CustomersService } from './customers.service';
import { ListCustomersQueryDto } from './dto/list-customers.query.dto';

/** /api/admin/customers — customer details and history (admin login required). */
@Controller('admin/customers')
@AdminAuth()
export class CustomersController {
  constructor(private readonly customers: CustomersService) {}

  @Get()
  list(@Query() query: ListCustomersQueryDto) {
    return this.customers.list(query);
  }

  @Get(':id')
  get(@Param('id', ParseIdPipe) id: string) {
    return this.customers.get(id);
  }
}

import { IsOptional, IsString, MaxLength } from 'class-validator';
import { PaginationQueryDto } from '../../common/dto/pagination';
import { TrimToUndefined } from '../../common/dto/transforms';

/** GET /api/admin/customers?q=&page=&pageSize= */
export class ListCustomersQueryDto extends PaginationQueryDto {
  /** Searches name, email and phone. */
  @IsOptional()
  @TrimToUndefined()
  @IsString()
  @MaxLength(100)
  q?: string;
}

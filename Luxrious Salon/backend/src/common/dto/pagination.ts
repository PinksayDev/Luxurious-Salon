import { IsInt, IsOptional, Max, Min } from 'class-validator';
import { ToNumber } from './transforms';

/** ?page=1&pageSize=20 on list endpoints. */
export class PaginationQueryDto {
  @IsOptional()
  @ToNumber()
  @IsInt()
  @Min(1)
  page: number = 1;

  @IsOptional()
  @ToNumber()
  @IsInt()
  @Min(1)
  @Max(100)
  pageSize: number = 20;
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export function paginated<T>(items: T[], total: number, query: PaginationQueryDto): Paginated<T> {
  return {
    items,
    total,
    page: query.page,
    pageSize: query.pageSize,
    totalPages: Math.max(1, Math.ceil(total / query.pageSize)),
  };
}

export const skipTake = (query: PaginationQueryDto) => ({
  skip: (query.page - 1) * query.pageSize,
  take: query.pageSize,
});

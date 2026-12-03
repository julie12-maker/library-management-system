import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Role } from '@prisma/client';
import { BorrowRequestsService } from './borrow-requests.service';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';
import { UpdateBorrowRequestDto } from './dto/update-borrow-request.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('borrow-requests')
@UseGuards(JwtAuthGuard, RolesGuard)
export class BorrowRequestsController {
  constructor(private borrowRequestsService: BorrowRequestsService) {}

  @Post()
  create(@Req() req: any, @Body() dto: CreateBorrowRequestDto) {
    return this.borrowRequestsService.create(req.user.id, dto);
  }

  @Get('mine')
  findMine(@Req() req: any) {
    return this.borrowRequestsService.findMine(req.user.id);
  }

  @Get()
  @Roles(Role.LIBRARIAN)
  findAll() {
    return this.borrowRequestsService.findAll();
  }

  @Patch(':id')
  @Roles(Role.LIBRARIAN)
  updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateBorrowRequestDto,
  ) {
    return this.borrowRequestsService.updateStatus(id, dto);
  }
}

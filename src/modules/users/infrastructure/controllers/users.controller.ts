import {
  ClassSerializerInterceptor,
  Controller,
  Get,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { PasetoGuard } from 'src/shared/guards/peseto.guard';
import { UsersService } from '../../application/users.service';
import {
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
  ApiInternalServerErrorResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { GetUser } from 'src/shared/decorators/get-user.decorator';
import { MeDto } from '../../application/dto/users.dto';

@ApiTags('users')
@Controller('users')
@ApiBearerAuth('pasetoJwt')
@UseGuards(PasetoGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  @ApiOperation({ summary: 'Get authenticated user profile with games stats' })
  @UseInterceptors(ClassSerializerInterceptor)
  @ApiOkResponse({
    description: 'The user profile has been successfully retrieved.',
    type: MeDto,
  })
  @ApiNotFoundResponse({
    description: 'User/s not founded.',
  })
  @ApiUnauthorizedResponse({
    description: 'User is not authorized.',
  })
  @ApiInternalServerErrorResponse({
    description: 'Error, cant get user/s.',
  })
  async getProfile(@GetUser('id') userId: string): Promise<MeDto> {
    return this.usersService.getUserWithGamesStats(userId);
  }
}

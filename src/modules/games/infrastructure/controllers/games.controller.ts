import {
  Body,
  ClassSerializerInterceptor,
  Controller,
  Post,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { PasetoGuard } from 'src/shared/guards/peseto.guard';
import { GameService } from '../../application/games.service';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import {
  CreateGameDto,
  CreateGameResponseDto,
  SavedGameResponseDto,
  SaveGameDto,
} from '../../application/dto/game.dto';
import { GetUser } from 'src/shared/decorators/get-user.decorator';

@ApiTags('game')
@Controller('games')
@UseGuards(PasetoGuard, ThrottlerGuard)
@ApiBearerAuth('pasetoJwt')
export class GameController {
  constructor(private readonly gameService: GameService) {}

  @Post('create')
  @ApiOperation({ summary: 'Create a new trivia game using AI' })
  @ApiOkResponse({
    description: 'The game has been successfully created.',
    type: CreateGameResponseDto,
  })
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @UseInterceptors(ClassSerializerInterceptor)
  async createGame(
    @Body() createGameDto: CreateGameDto,
    @GetUser('id') userId: string,
  ): Promise<CreateGameResponseDto> {
    return this.gameService.create(createGameDto, userId);
  }

  @Post('save')
  @ApiOperation({ summary: 'Save the game results for the user' })
  @ApiOkResponse({
    description: 'Game saved successfully.',
    type: SavedGameResponseDto,
  })
  @ApiBadRequestResponse({
    description: 'Failed to save game.',
  })
  @UseInterceptors(ClassSerializerInterceptor)
  async saveGame(
    @Body() saveGameDto: SaveGameDto,
    @GetUser('id') userId: string,
  ): Promise<SavedGameResponseDto> {
    return this.gameService.saveGame(saveGameDto, userId);
  }
}

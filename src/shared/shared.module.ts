import { Global, Module } from '@nestjs/common';
import { TokenService } from './services/generate-token.service';
import { UsersModule } from 'src/modules/users/users.module';
import { GeminiService } from './services/gemini.service';
import { SerperImageService } from './services/serper-image.service';

@Global()
@Module({
  imports: [UsersModule],
  providers: [TokenService, GeminiService, SerperImageService],
  exports: [TokenService, GeminiService, SerperImageService],
})
export class SharedModule {}

import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  mixin,
  Type,
} from '@nestjs/common';
import { Observable } from 'rxjs';

//How to use interceptor
// Caso	Interceptor de NestJS	FileToBodyInterceptor
// 1 archivo, raíz del body	FileInterceptor('nombre')	FileToBodyInterceptor()
// 1 archivo, ruta custom	FileInterceptor('nombre')	FileToBodyInterceptor([{ field, target }])
// Varios archivos, rutas custom	FileFieldsInterceptor([...])	FileToBodyInterceptor([{ field, target }, ...])

interface FileMapping {
  field: string;
  target: string;
}

export function FileToBodyInterceptor(
  mappings?: FileMapping[],
): Type<NestInterceptor> {
  @Injectable()
  class MixinInterceptor implements NestInterceptor {
    intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
      const request = context.switchToHttp().getRequest();
      const allFiles: Express.Multer.File[] = [];

      if (request.file) allFiles.push(request.file);

      if (request.files) {
        if (Array.isArray(request.files)) {
          allFiles.push(...request.files);
        } else {
          Object.values(request.files).forEach((f: any) => {
            if (Array.isArray(f)) allFiles.push(...f);
            else allFiles.push(f);
          });
        }
      }

      allFiles.forEach((file) => {
        let targetPath = file.fieldname;

        const mapping = mappings?.find((m) => m.field === file.fieldname);
        if (mapping) targetPath = mapping.target.replace(/^body\./, '');

        this.injectValue(request.body, targetPath, file);
      });

      return next.handle();
    }

    private injectValue(body: any, path: string, file: any) {
      const keys = path.split('.');

      const destinationKey = keys.pop();
      if (!destinationKey) return;

      let currentLevel = body;

      for (const key of keys) {
        if (!currentLevel[key] || typeof currentLevel[key] !== 'object') {
          currentLevel[key] = {};
        }
        currentLevel = currentLevel[key];
      }

      const existingData = currentLevel[destinationKey];

      if (!existingData) {
        currentLevel[destinationKey] = file;
      } else if (Array.isArray(existingData)) {
        existingData.push(file);
      } else {
        currentLevel[destinationKey] = [existingData, file];
      }
    }
  }

  return mixin(MixinInterceptor);
}

import { Catch, HttpException } from '@nestjs/common';
import type { ArgumentsHost, ExceptionFilter } from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter<HttpException> {
  constructor(private readonly adapterHost: HttpAdapterHost) {}

  catch(exception: HttpException, host: ArgumentsHost): void {
    const context = host.switchToHttp();
    const adapter = this.adapterHost.httpAdapter;
    const statusCode = exception.getStatus();
    const details = exception.getResponse();

    const message =
      typeof details === 'string'
        ? details
        : 'message' in details
          ? details.message
          : exception.message;

    adapter.reply(
      context.getResponse(),
      {
        statusCode,
        message,
        path: adapter.getRequestUrl(context.getRequest()).split('?')[0],
      },
      statusCode,
    );
  }
}

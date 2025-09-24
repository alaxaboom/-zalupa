import { Injectable } from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';
import { Observable } from 'rxjs';
import { TokenRequest, TokenResponse } from '../proto/auth/auth';

interface AuthService {
  verifyToken(data: TokenRequest): Observable<TokenResponse>;
}

@Injectable()
export class AuthService {
  private authService: AuthService;

  constructor(@Inject('AUTH_SERVICE') private client: ClientGrpc) {}

  onModuleInit() {
    this.authService = this.client.getService<AuthService>('AuthService');
  }

  verifyToken(token: string): Observable<TokenResponse> {
    return this.authService.verifyToken({ token });
  }
}
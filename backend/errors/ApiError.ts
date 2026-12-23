// Bara avsiktliga felmeddelanden får skickas till klienten.
export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

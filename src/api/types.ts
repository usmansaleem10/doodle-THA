export interface Message {
  _id: string;
  message: string;
  author: string;
  createdAt: string;
}

export interface CreateMessageBody {
  message: string;
  author: string;
}

export interface GetMessagesParams {
  after?: string;
  before?: string;
  limit?: number;
}

export interface NormalizedApiError {
  statusCode: number;
  message: string;
}

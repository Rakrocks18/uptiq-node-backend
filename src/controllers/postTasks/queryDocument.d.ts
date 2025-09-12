import type { Request, Response } from "express";
declare function queryDocument(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
declare function getUserDocuments(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
export { queryDocument, getUserDocuments };
//# sourceMappingURL=queryDocument.d.ts.map
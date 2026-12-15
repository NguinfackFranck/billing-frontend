export interface QualityIssue{
    code: string,
    message: string,
    severity: 'info' | 'warning' | 'error';
}
export interface ValidationResponse {
  qualityScore: number;          
  issues: QualityIssue[];        
  suggestedRewrites: string[];   
}
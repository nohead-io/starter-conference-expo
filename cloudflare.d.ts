// The part of Cloudflare's types that push.ts uses. All of them, which
// `wrangler types` writes, clash with React Native's.
declare module "cloudflare:workers" {
  interface Storage {
    sql: { exec<Row>(query: string, ...values: (string | number)[]): { toArray(): Row[] } }
    setAlarm(time: number): Promise<void>
  }
  export abstract class DurableObject<Env> {
    protected ctx: { storage: Storage }
    protected env: Env
    constructor(ctx: { storage: Storage }, env: Env)
  }
}

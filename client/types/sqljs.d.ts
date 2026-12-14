declare module "sql.js" {
  interface SqlResult {
    columns: string[];
    values: Array<Array<string | number | null>>;
  }
  interface SqlDatabase {
    run(sql: string): void;
    exec(sql: string): SqlResult[];
    close(): void;
  }
  interface SqlJsStatic {
    Database: new () => SqlDatabase;
  }
  export default function initSqlJs(config?: { locateFile?: (file: string) => string }): Promise<SqlJsStatic>;
}

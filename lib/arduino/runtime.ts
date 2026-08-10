// Safe Arduino C++ interpreter — NO eval(), NO new Function()
// Implements: tokenizer → recursive-descent parser → async tree-walking interpreter

// =================== TOKENIZER ===================

type TK =
  | "NUM" | "STR" | "ID" | "OP" | "SEMI" | "COMMA" | "DOT"
  | "LP" | "RP" | "LB" | "RB" | "LSQ" | "RSQ" | "EOF"

interface Token { kind: TK; val: string; line: number }

function tokenize(src: string): Token[] {
  const tokens: Token[] = []
  let i = 0
  let line = 1

  while (i < src.length) {
    const ch = src[i]

    if (ch === "\n") { line++; i++; continue }
    if (/\s/.test(ch)) { i++; continue }

    // Line comment
    if (src[i] === "/" && src[i + 1] === "/") {
      while (i < src.length && src[i] !== "\n") i++
      continue
    }
    // Block comment
    if (src[i] === "/" && src[i + 1] === "*") {
      i += 2
      while (i < src.length && !(src[i] === "*" && src[i + 1] === "/")) {
        if (src[i] === "\n") line++
        i++
      }
      i += 2
      continue
    }
    // Preprocessor directive
    if (ch === "#") {
      while (i < src.length && src[i] !== "\n") i++
      continue
    }

    // Number
    if (/\d/.test(ch) || (ch === "." && /\d/.test(src[i + 1] ?? ""))) {
      let num = ""
      // Handle 0x hex
      if (ch === "0" && (src[i + 1] === "x" || src[i + 1] === "X")) {
        num = "0x"
        i += 2
        while (i < src.length && /[0-9a-fA-F]/.test(src[i])) num += src[i++]
      } else {
        while (i < src.length && /[\d.]/.test(src[i])) num += src[i++]
      }
      while (i < src.length && /[LlUuFf]/.test(src[i])) i++ // suffix
      tokens.push({ kind: "NUM", val: num, line })
      continue
    }

    // String literal
    if (ch === '"') {
      let str = ""
      i++
      while (i < src.length && src[i] !== '"') {
        if (src[i] === "\\" && i + 1 < src.length) {
          i++
          const esc: Record<string, string> = { n: "\n", t: "\t", r: "\r", '"': '"', "\\": "\\" }
          str += esc[src[i]] ?? src[i]
        } else {
          str += src[i]
        }
        i++
      }
      i++
      tokens.push({ kind: "STR", val: str, line })
      continue
    }

    // Char literal → number
    if (ch === "'") {
      i++
      let c = src[i]
      if (c === "\\" && i + 1 < src.length) { i++; c = src[i] }
      i++ // char
      if (src[i] === "'") i++ // closing '
      tokens.push({ kind: "NUM", val: String(c.charCodeAt(0)), line })
      continue
    }

    // Identifier / keyword
    if (/[a-zA-Z_]/.test(ch)) {
      let id = ""
      while (i < src.length && /[a-zA-Z_0-9]/.test(src[i])) id += src[i++]
      tokens.push({ kind: "ID", val: id, line })
      continue
    }

    // Punctuation
    if (ch === ";") { tokens.push({ kind: "SEMI", val: ";", line }); i++; continue }
    if (ch === ",") { tokens.push({ kind: "COMMA", val: ",", line }); i++; continue }
    if (ch === ".") { tokens.push({ kind: "DOT", val: ".", line }); i++; continue }
    if (ch === "(") { tokens.push({ kind: "LP", val: "(", line }); i++; continue }
    if (ch === ")") { tokens.push({ kind: "RP", val: ")", line }); i++; continue }
    if (ch === "{") { tokens.push({ kind: "LB", val: "{", line }); i++; continue }
    if (ch === "}") { tokens.push({ kind: "RB", val: "}", line }); i++; continue }
    if (ch === "[") { tokens.push({ kind: "LSQ", val: "[", line }); i++; continue }
    if (ch === "]") { tokens.push({ kind: "RSQ", val: "]", line }); i++; continue }

    // Multi-char operators
    const two = src.slice(i, i + 2)
    if (["==", "!=", "<=", ">=", "&&", "||", "++", "--", "+=", "-=", "*=", "/=", "%=", "<<", ">>", "->"].includes(two)) {
      tokens.push({ kind: "OP", val: two, line }); i += 2; continue
    }

    // Single-char operators
    if ("+-*/%=!<>&|^~?:".includes(ch)) {
      tokens.push({ kind: "OP", val: ch, line }); i++; continue
    }

    i++ // skip unknown
  }

  tokens.push({ kind: "EOF", val: "", line })
  return tokens
}

// =================== AST ===================

type Stmt =
  | { t: "VarDecl"; name: string; init: Expr | null }
  | { t: "Expr"; expr: Expr }
  | { t: "If"; cond: Expr; then: Stmt[]; els: Stmt[] | null }
  | { t: "While"; cond: Expr; body: Stmt[] }
  | { t: "For"; init: Stmt | null; cond: Expr | null; update: Expr | null; body: Stmt[] }
  | { t: "Return"; value: Expr | null }
  | { t: "Break" }
  | { t: "Continue" }

type Expr =
  | { t: "Num"; val: number }
  | { t: "Str"; val: string }
  | { t: "Id"; name: string }
  | { t: "Bin"; op: string; left: Expr; right: Expr }
  | { t: "Unary"; op: string; operand: Expr; prefix: boolean }
  | { t: "Assign"; op: string; target: Expr; val: Expr }
  | { t: "Call"; callee: Expr; args: Expr[] }
  | { t: "Member"; obj: Expr; prop: string }
  | { t: "Index"; obj: Expr; idx: Expr }
  | { t: "Ternary"; cond: Expr; then: Expr; els: Expr }
  | { t: "Cast"; ctype: string; operand: Expr }

interface FuncDecl {
  name: string
  params: { name: string }[]
  body: Stmt[]
}

interface Program {
  globals: Stmt[]
  funcs: Map<string, FuncDecl>
}

// =================== PARSER ===================

const TYPE_KW = new Set([
  "void", "int", "float", "double", "long", "short", "byte", "boolean", "bool",
  "unsigned", "signed", "char", "String", "const", "static", "volatile", "auto",
])

class Parser {
  private pos = 0
  constructor(private tokens: Token[]) {}

  private peek(): Token { return this.tokens[this.pos] ?? { kind: "EOF", val: "", line: 0 } }
  private eat(): Token {
    const t = this.peek()
    if (t.kind !== "EOF") this.pos++
    return t
  }
  private expect(kind: TK, val?: string): Token {
    const t = this.eat()
    if (t.kind !== kind) throw new Error(`Line ${t.line}: Expected ${kind} got '${t.val}'`)
    if (val !== undefined && t.val !== val) throw new Error(`Line ${t.line}: Expected '${val}' got '${t.val}'`)
    return t
  }
  private match(kind: TK, val?: string): boolean {
    const t = this.peek()
    return t.kind === kind && (val === undefined || t.val === val)
  }
  private isType(): boolean {
    return this.peek().kind === "ID" && TYPE_KW.has(this.peek().val)
  }

  parse(): Program {
    const globals: Stmt[] = []
    const funcs = new Map<string, FuncDecl>()

    while (!this.match("EOF")) {
      if (this.match("SEMI")) { this.eat(); continue }
      try {
        const saved = this.pos
        if (this.isType()) {
          // Consume type tokens
          let vtype = ""
          while (this.isType()) { if (vtype) vtype += " "; vtype += this.eat().val }
          while (this.match("OP", "*")) { this.eat(); vtype += "*" }

          if (this.match("ID")) {
            const name = this.eat().val
            if (this.match("LP")) {
              // Function declaration
              this.eat() // (
              const params: { name: string }[] = []
              while (!this.match("RP") && !this.match("EOF")) {
                // Parse param type
                while (this.isType()) this.eat()
                while (this.match("OP", "*")) this.eat()
                if (this.match("ID")) {
                  const pname = this.eat().val
                  // skip array brackets
                  while (this.match("LSQ")) { this.eat(); if (!this.match("RSQ")) this.eat(); if (this.match("RSQ")) this.eat() }
                  params.push({ name: pname })
                }
                if (this.match("COMMA")) this.eat()
              }
              if (this.match("RP")) this.eat()

              if (this.match("LB")) {
                const body = this.parseBlock()
                funcs.set(name, { name, params, body })
              } else if (this.match("SEMI")) {
                this.eat() // forward decl
              }
              continue
            }
          }
          // Not a function — restore and parse as statement
          this.pos = saved
        }
        const s = this.parseStmt()
        globals.push(s)
      } catch {
        // recover: skip to next semicolon or brace
        while (!this.match("SEMI") && !this.match("RB") && !this.match("EOF")) this.eat()
        if (this.match("SEMI")) this.eat()
      }
    }

    return { globals, funcs }
  }

  private parseBlock(): Stmt[] {
    this.expect("LB")
    const stmts: Stmt[] = []
    while (!this.match("RB") && !this.match("EOF")) {
      if (this.match("SEMI")) { this.eat(); continue }
      try { stmts.push(this.parseStmt()) } catch {
        while (!this.match("SEMI") && !this.match("RB") && !this.match("EOF")) this.eat()
        if (this.match("SEMI")) this.eat()
      }
    }
    if (this.match("RB")) this.eat()
    return stmts
  }

  private parseStmt(): Stmt {
    if (this.isType()) return this.parseVarDecl()

    const v = this.peek().val
    if (v === "if") return this.parseIf()
    if (v === "while") return this.parseWhile()
    if (v === "for") return this.parseFor()
    if (v === "do") { // do-while
      this.eat()
      const body = this.parseBlock()
      if (this.match("ID", "while")) { this.eat(); this.expect("LP"); this.parseExpr(); this.expect("RP") }
      if (this.match("SEMI")) this.eat()
      return { t: "While", cond: { t: "Num", val: 1 }, body }
    }
    if (v === "return") {
      this.eat()
      if (this.match("SEMI")) { this.eat(); return { t: "Return", value: null } }
      const val = this.parseExpr()
      if (this.match("SEMI")) this.eat()
      return { t: "Return", value: val }
    }
    if (v === "break") { this.eat(); if (this.match("SEMI")) this.eat(); return { t: "Break" } }
    if (v === "continue") { this.eat(); if (this.match("SEMI")) this.eat(); return { t: "Continue" } }
    if (this.match("LB")) {
      const body = this.parseBlock()
      return { t: "If", cond: { t: "Num", val: 1 }, then: body, els: null }
    }

    const expr = this.parseExpr()
    if (this.match("SEMI")) this.eat()
    return { t: "Expr", expr }
  }

  private parseVarDecl(): Stmt {
    while (this.isType()) this.eat()
    while (this.match("OP", "*")) this.eat()
    // handle array type suffix on type name
    const name = this.match("ID") ? this.eat().val : "_unknown"
    while (this.match("LSQ")) { this.eat(); if (!this.match("RSQ")) this.eat(); if (this.match("RSQ")) this.eat() }

    let init: Expr | null = null
    if (this.match("OP", "=")) { this.eat(); init = this.parseExpr() }

    // Multiple declarations
    while (this.match("COMMA")) {
      this.eat()
      if (this.match("ID")) this.eat()
      if (this.match("OP", "=")) { this.eat(); this.parseExpr() }
    }
    if (this.match("SEMI")) this.eat()
    return { t: "VarDecl", name, init }
  }

  private parseIf(): Stmt {
    this.eat() // if
    this.expect("LP")
    const cond = this.parseExpr()
    this.expect("RP")
    const then = this.match("LB") ? this.parseBlock() : [this.parseStmt()]
    let els: Stmt[] | null = null
    if (this.match("ID", "else")) {
      this.eat()
      els = this.match("ID", "if") ? [this.parseIf()] : (this.match("LB") ? this.parseBlock() : [this.parseStmt()])
    }
    return { t: "If", cond, then, els }
  }

  private parseWhile(): Stmt {
    this.eat() // while
    this.expect("LP")
    const cond = this.parseExpr()
    this.expect("RP")
    const body = this.match("LB") ? this.parseBlock() : [this.parseStmt()]
    return { t: "While", cond, body }
  }

  private parseFor(): Stmt {
    this.eat() // for
    this.expect("LP")
    let init: Stmt | null = null
    if (!this.match("SEMI")) {
      init = this.isType() ? this.parseVarDecl() : (() => { const e = this.parseExpr(); if (this.match("SEMI")) this.eat(); return { t: "Expr", expr: e } as Stmt })()
    } else { this.eat() }
    const cond: Expr | null = this.match("SEMI") ? null : this.parseExpr()
    if (this.match("SEMI")) this.eat()
    const update: Expr | null = this.match("RP") ? null : this.parseExpr()
    this.expect("RP")
    const body = this.match("LB") ? this.parseBlock() : [this.parseStmt()]
    return { t: "For", init, cond, update, body }
  }

  // Expression parsing (precedence climbing)
  private parseExpr(): Expr { return this.parseAssign() }

  private parseAssign(): Expr {
    const left = this.parseTernary()
    const assignOps = ["=", "+=", "-=", "*=", "/=", "%=", "&=", "|=", "^="]
    if (this.match("OP") && assignOps.includes(this.peek().val)) {
      const op = this.eat().val
      return { t: "Assign", op, target: left, val: this.parseAssign() }
    }
    return left
  }

  private parseTernary(): Expr {
    const c = this.parseOr()
    if (this.match("OP", "?")) {
      this.eat()
      const then = this.parseExpr()
      this.expect("OP", ":")
      return { t: "Ternary", cond: c, then, els: this.parseTernary() }
    }
    return c
  }

  private parseOr(): Expr {
    let l = this.parseAnd()
    while (this.match("OP", "||")) { this.eat(); l = { t: "Bin", op: "||", left: l, right: this.parseAnd() } }
    return l
  }
  private parseAnd(): Expr {
    let l = this.parseEq()
    while (this.match("OP", "&&")) { this.eat(); l = { t: "Bin", op: "&&", left: l, right: this.parseEq() } }
    return l
  }
  private parseEq(): Expr {
    let l = this.parseRel()
    while (this.match("OP") && ["==", "!="].includes(this.peek().val)) {
      const op = this.eat().val; l = { t: "Bin", op, left: l, right: this.parseRel() }
    }
    return l
  }
  private parseRel(): Expr {
    let l = this.parseBitOr()
    while (this.match("OP") && ["<", ">", "<=", ">="].includes(this.peek().val)) {
      const op = this.eat().val; l = { t: "Bin", op, left: l, right: this.parseBitOr() }
    }
    return l
  }
  private parseBitOr(): Expr {
    let l = this.parseBitAnd()
    while (this.match("OP") && ["|", "^"].includes(this.peek().val)) {
      const op = this.eat().val; l = { t: "Bin", op, left: l, right: this.parseBitAnd() }
    }
    return l
  }
  private parseBitAnd(): Expr {
    let l = this.parseShift()
    while (this.match("OP", "&")) { this.eat(); l = { t: "Bin", op: "&", left: l, right: this.parseShift() } }
    return l
  }
  private parseShift(): Expr {
    let l = this.parseAdd()
    while (this.match("OP") && ["<<", ">>"].includes(this.peek().val)) {
      const op = this.eat().val; l = { t: "Bin", op, left: l, right: this.parseAdd() }
    }
    return l
  }
  private parseAdd(): Expr {
    let l = this.parseMul()
    while (this.match("OP") && ["+", "-"].includes(this.peek().val)) {
      const op = this.eat().val; l = { t: "Bin", op, left: l, right: this.parseMul() }
    }
    return l
  }
  private parseMul(): Expr {
    let l = this.parseUnary()
    while (this.match("OP") && ["*", "/", "%"].includes(this.peek().val)) {
      const op = this.eat().val; l = { t: "Bin", op, left: l, right: this.parseUnary() }
    }
    return l
  }

  private parseUnary(): Expr {
    if (this.match("OP") && ["!", "-", "~", "+"].includes(this.peek().val)) {
      const op = this.eat().val; return { t: "Unary", op, operand: this.parseUnary(), prefix: true }
    }
    if (this.match("OP", "++") || this.match("OP", "--")) {
      const op = this.eat().val; return { t: "Unary", op, operand: this.parseUnary(), prefix: true }
    }
    // Cast: (type)expr
    if (this.match("LP")) {
      const saved = this.pos
      this.eat()
      if (this.isType()) {
        let ctype = ""
        while (this.isType()) { if (ctype) ctype += " "; ctype += this.eat().val }
        while (this.match("OP", "*")) { this.eat(); ctype += "*" }
        if (this.match("RP")) { this.eat(); return { t: "Cast", ctype, operand: this.parseUnary() } }
      }
      this.pos = saved
    }
    return this.parsePostfix()
  }

  private parsePostfix(): Expr {
    let e = this.parsePrimary()
    while (true) {
      if (this.match("OP", "++") || this.match("OP", "--")) {
        const op = this.eat().val; e = { t: "Unary", op, operand: e, prefix: false }
      } else if (this.match("LP")) {
        this.eat()
        const args: Expr[] = []
        while (!this.match("RP") && !this.match("EOF")) { args.push(this.parseExpr()); if (this.match("COMMA")) this.eat() }
        if (this.match("RP")) this.eat()
        e = { t: "Call", callee: e, args }
      } else if (this.match("DOT")) {
        this.eat(); const prop = this.match("ID") ? this.eat().val : ""
        e = { t: "Member", obj: e, prop }
      } else if (this.match("LSQ")) {
        this.eat(); const idx = this.parseExpr(); if (this.match("RSQ")) this.eat()
        e = { t: "Index", obj: e, idx }
      } else { break }
    }
    return e
  }

  private parsePrimary(): Expr {
    const t = this.peek()
    if (t.kind === "NUM") { this.eat(); return { t: "Num", val: Number(t.val) } }
    if (t.kind === "STR") { this.eat(); return { t: "Str", val: t.val } }
    if (t.kind === "ID") { this.eat(); return { t: "Id", name: t.val } }
    if (t.kind === "LP") { this.eat(); const e = this.parseExpr(); if (this.match("RP")) this.eat(); return e }
    this.eat()
    return { t: "Num", val: 0 }
  }
}

// =================== INTERPRETER ===================

type Value = number | string | boolean | null | Value[]

class StopSignal extends Error { constructor() { super("stopped") } }
class ReturnSignal { constructor(public value: Value) {} }
class BreakSignal {}
class ContinueSignal {}

type Scope = Map<string, Value>

const CONSTS: Record<string, Value> = {
  HIGH: 1, LOW: 0,
  INPUT: 0, OUTPUT: 1, INPUT_PULLUP: 2,
  true: 1, false: 0, True: 1, False: 0,
  LED_BUILTIN: 13, LSBFIRST: 0, MSBFIRST: 1,
  A0: 14, A1: 15, A2: 16, A3: 17, A4: 18, A5: 19,
}

export interface ArduinoCallbacks {
  onPinChange: (pin: number, value: number, isPwm: boolean) => void
  onPinModeChange: (pin: number, mode: number) => void
  getDigitalInput: (pin: number) => number
  getAnalogInput: (pin: number) => number
  onSerial: (text: string, newline: boolean) => void
  onError: (msg: string) => void
}

export interface ArduinoRuntime {
  start(code: string): Promise<void>
  stop(): void
  reset(): void
}

export class VirtualArduinoRuntime implements ArduinoRuntime {
  private program: Program | null = null
  private globalScope: Scope = new Map()
  private running = false
  private startMs = 0
  private steps = 0
  private abort = new AbortController()

  constructor(private cb: ArduinoCallbacks) {}

  reset() {
    this.stop()
    this.globalScope = new Map()
  }

  stop() {
    this.running = false
    this.abort.abort()
    this.abort = new AbortController()
  }

  async start(code: string): Promise<void> {
    this.stop()
    this.globalScope = new Map()
    this.running = true
    this.startMs = Date.now()
    this.steps = 0

    let prog: Program
    try {
      const tokens = tokenize(code)
      prog = new Parser(tokens).parse()
    } catch (e) {
      this.running = false
      this.cb.onError(`Parse error: ${e instanceof Error ? e.message : String(e)}`)
      return
    }
    this.program = prog

    try {
      for (const s of prog.globals) await this.execStmt(s, this.globalScope)
      if (prog.funcs.has("setup")) await this.callFunc("setup", [])
      if (prog.funcs.has("loop")) {
        while (this.running && !this.abort.signal.aborted) {
          await this.callFunc("loop", [])
          await this.yield_()
        }
      }
    } catch (e) {
      if (e instanceof StopSignal || this.abort.signal.aborted) return
      this.running = false
      const msg = e instanceof Error ? e.message : String(e)
      if (msg !== "stopped") this.cb.onError(msg)
    }
  }

  private yield_(): Promise<void> {
    return new Promise((res, rej) => {
      const t = setTimeout(res, 0)
      this.abort.signal.addEventListener("abort", () => { clearTimeout(t); rej(new StopSignal()) }, { once: true })
    })
  }

  private sleep_(ms: number): Promise<void> {
    return new Promise((res, rej) => {
      const t = setTimeout(res, Math.max(0, ms))
      this.abort.signal.addEventListener("abort", () => { clearTimeout(t); rej(new StopSignal()) }, { once: true })
    })
  }

  private async callFunc(name: string, args: Value[]): Promise<Value> {
    if (!this.program) return null
    const func = this.program.funcs.get(name)
    if (!func) return 0

    const scope: Scope = new Map(this.globalScope)
    for (let i = 0; i < func.params.length; i++) scope.set(func.params[i].name, args[i] ?? 0)

    try {
      await this.execStmts(func.body, scope)
    } catch (e) {
      if (e instanceof ReturnSignal) {
        // Sync modified globals back
        for (const k of this.globalScope.keys()) if (scope.has(k)) this.globalScope.set(k, scope.get(k)!)
        return e.value
      }
      throw e
    }

    for (const k of this.globalScope.keys()) if (scope.has(k)) this.globalScope.set(k, scope.get(k)!)
    return null
  }

  private async execStmts(stmts: Stmt[], scope: Scope): Promise<void> {
    for (const s of stmts) {
      if (this.abort.signal.aborted) throw new StopSignal()
      await this.execStmt(s, scope)
    }
  }

  private async execStmt(stmt: Stmt, scope: Scope): Promise<void> {
    this.steps++
    if (this.steps % 10000 === 0) await this.yield_()

    switch (stmt.t) {
      case "VarDecl": {
        const val = stmt.init ? await this.evalExpr(stmt.init, scope) : 0
        scope.set(stmt.name, val)
        break
      }
      case "Expr": await this.evalExpr(stmt.expr, scope); break
      case "If": {
        const c = await this.evalExpr(stmt.cond, scope)
        if (this.truthy(c)) await this.execStmts(stmt.then, scope)
        else if (stmt.els) await this.execStmts(stmt.els, scope)
        break
      }
      case "While": {
        while (true) {
          if (this.abort.signal.aborted) throw new StopSignal()
          if (!this.truthy(await this.evalExpr(stmt.cond, scope))) break
          try { await this.execStmts(stmt.body, scope) } catch (e) {
            if (e instanceof BreakSignal) break
            if (e instanceof ContinueSignal) continue
            throw e
          }
        }
        break
      }
      case "For": {
        const fs: Scope = new Map(scope)
        if (stmt.init) await this.execStmt(stmt.init, fs)
        while (true) {
          if (this.abort.signal.aborted) throw new StopSignal()
          if (stmt.cond && !this.truthy(await this.evalExpr(stmt.cond, fs))) break
          try { await this.execStmts(stmt.body, fs) } catch (e) {
            if (e instanceof BreakSignal) break
            if (e instanceof ContinueSignal) { if (stmt.update) await this.evalExpr(stmt.update, fs); continue }
            throw e
          }
          if (stmt.update) await this.evalExpr(stmt.update, fs)
        }
        for (const k of scope.keys()) if (fs.has(k)) scope.set(k, fs.get(k)!)
        break
      }
      case "Return": throw new ReturnSignal(stmt.value ? await this.evalExpr(stmt.value, scope) : null)
      case "Break": throw new BreakSignal()
      case "Continue": throw new ContinueSignal()
    }
  }

  private async evalExpr(expr: Expr, scope: Scope): Promise<Value> {
    switch (expr.t) {
      case "Num": return expr.val
      case "Str": return expr.val
      case "Id": {
        const n = expr.name
        if (n in CONSTS) return CONSTS[n]
        if (scope.has(n)) return scope.get(n)!
        if (this.globalScope.has(n)) return this.globalScope.get(n)!
        return 0
      }
      case "Bin": {
        const L = await this.evalExpr(expr.left, scope)
        if (expr.op === "&&") return this.truthy(L) ? (this.truthy(await this.evalExpr(expr.right, scope)) ? 1 : 0) : 0
        if (expr.op === "||") return this.truthy(L) ? 1 : (this.truthy(await this.evalExpr(expr.right, scope)) ? 1 : 0)
        const R = await this.evalExpr(expr.right, scope)
        const l = this.toNum(L), r = this.toNum(R)
        switch (expr.op) {
          case "+": return (typeof L === "string" || typeof R === "string") ? String(L) + String(R) : l + r
          case "-": return l - r
          case "*": return l * r
          case "/": return r === 0 ? 0 : Math.trunc(l / r)
          case "%": return r === 0 ? 0 : l % r
          case "==": return L === R || l === r ? 1 : 0
          case "!=": return L !== R && l !== r ? 1 : 0
          case "<": return l < r ? 1 : 0
          case ">": return l > r ? 1 : 0
          case "<=": return l <= r ? 1 : 0
          case ">=": return l >= r ? 1 : 0
          case "&": return l & r
          case "|": return l | r
          case "^": return l ^ r
          case "<<": return l << r
          case ">>": return l >> r
          default: return 0
        }
      }
      case "Unary": {
        const op = expr.op
        if (op === "++" || op === "--") {
          const d = op === "++" ? 1 : -1
          const cur = this.toNum(await this.evalExpr(expr.operand, scope))
          await this.doAssign(expr.operand, cur + d, scope)
          return expr.prefix ? cur + d : cur
        }
        const v = await this.evalExpr(expr.operand, scope)
        switch (op) {
          case "!": return this.truthy(v) ? 0 : 1
          case "-": return -this.toNum(v)
          case "~": return ~this.toNum(v)
          default: return v
        }
      }
      case "Assign": {
        if (expr.op === "=") {
          const v = await this.evalExpr(expr.val, scope)
          await this.doAssign(expr.target, v, scope)
          return v
        }
        const cur = this.toNum(await this.evalExpr(expr.target, scope))
        const rhs = this.toNum(await this.evalExpr(expr.val, scope))
        let res = cur
        switch (expr.op) {
          case "+=": res = cur + rhs; break
          case "-=": res = cur - rhs; break
          case "*=": res = cur * rhs; break
          case "/=": res = rhs === 0 ? 0 : Math.trunc(cur / rhs); break
          case "%=": res = cur % rhs; break
          case "&=": res = cur & rhs; break
          case "|=": res = cur | rhs; break
        }
        await this.doAssign(expr.target, res, scope)
        return res
      }
      case "Cast": {
        const v = this.toNum(await this.evalExpr(expr.operand, scope))
        switch (expr.ctype.trim()) {
          case "int": case "long": return Math.trunc(v)
          case "byte": return v & 0xff
          case "char": return v & 0xff
          case "bool": case "boolean": return v ? 1 : 0
          default: return v
        }
      }
      case "Call": {
        const args: Value[] = []
        for (const a of expr.args) args.push(await this.evalExpr(a, scope))
        if (expr.callee.t === "Id") return await this.callBuiltin(expr.callee.name, args)
        if (expr.callee.t === "Member") {
          if (expr.callee.obj.t === "Id" && expr.callee.obj.name === "Serial") {
            return await this.callSerial(expr.callee.prop, args)
          }
          return 0
        }
        return 0
      }
      case "Member": {
        if (expr.obj.t === "Id") {
          const key = `${expr.obj.name}.${expr.prop}`
          if (key in CONSTS) return CONSTS[key]
        }
        return 0
      }
      case "Index": {
        const arr = await this.evalExpr(expr.obj, scope)
        const idx = this.toNum(await this.evalExpr(expr.idx, scope))
        return Array.isArray(arr) ? (arr[idx] ?? 0) : 0
      }
      case "Ternary": {
        return this.truthy(await this.evalExpr(expr.cond, scope))
          ? await this.evalExpr(expr.then, scope)
          : await this.evalExpr(expr.els, scope)
      }
      default: return 0
    }
  }

  private async doAssign(target: Expr, value: Value, scope: Scope): Promise<void> {
    if (target.t === "Id") {
      if (scope.has(target.name)) scope.set(target.name, value)
      else this.globalScope.set(target.name, value)
    } else if (target.t === "Index") {
      const arr = await this.evalExpr(target.obj, scope)
      const idx = this.toNum(await this.evalExpr(target.idx, scope))
      if (Array.isArray(arr)) arr[idx] = value
    }
  }

  private async callBuiltin(name: string, args: Value[]): Promise<Value> {
    const a = (i: number) => this.toNum(args[i] ?? 0)

    switch (name) {
      case "pinMode": {
        const pin = a(0), mode = a(1)
        this.cb.onPinModeChange(pin, mode)
        return null
      }
      case "digitalWrite": {
        const pin = a(0), val = a(1) ? 1 : 0
        this.cb.onPinChange(pin, val, false)
        return null
      }
      case "digitalRead": {
        return this.cb.getDigitalInput(a(0))
      }
      case "analogRead": {
        return this.cb.getAnalogInput(a(0))
      }
      case "analogWrite": {
        const pin = a(0), val = Math.max(0, Math.min(255, Math.round(a(1))))
        this.cb.onPinChange(pin, val, true)
        return null
      }
      case "delay": await this.sleep_(a(0)); return null
      case "delayMicroseconds": await this.sleep_(a(0) / 1000); return null
      case "millis": return Date.now() - this.startMs
      case "micros": return (Date.now() - this.startMs) * 1000
      case "map": {
        const x = a(0), iMin = a(1), iMax = a(2), oMin = a(3), oMax = a(4)
        return Math.round((x - iMin) * (oMax - oMin) / (iMax - iMin) + oMin)
      }
      case "constrain": return Math.max(a(1), Math.min(a(2), a(0)))
      case "abs": return Math.abs(a(0))
      case "min": return Math.min(a(0), a(1))
      case "max": return Math.max(a(0), a(1))
      case "pow": return Math.pow(a(0), a(1))
      case "sqrt": return Math.sqrt(a(0))
      case "sq": return a(0) * a(0)
      case "random": return args.length === 1 ? Math.floor(Math.random() * a(0)) : Math.floor(Math.random() * (a(1) - a(0))) + a(0)
      case "randomSeed": case "tone": case "noTone": case "attachInterrupt": case "detachInterrupt": return null
      case "String": return String(args[0] ?? "")
      case "int": return Math.trunc(a(0))
      case "float": case "double": return a(0)
      case "byte": return a(0) & 0xff
      case "boolean": case "bool": return a(0) ? 1 : 0
      case "long": return Math.trunc(a(0))
      case "char": return a(0) & 0xff
      case "sizeof": return 1
      default:
        if (this.program?.funcs.has(name)) return await this.callFunc(name, args)
        return 0
    }
  }

  private async callSerial(method: string, args: Value[]): Promise<Value> {
    switch (method) {
      case "begin": return null
      case "print": this.cb.onSerial(String(args[0] ?? ""), false); return (String(args[0] ?? "")).length
      case "println": this.cb.onSerial(String(args[0] ?? ""), true); return (String(args[0] ?? "")).length + 2
      case "available": return 0
      case "read": return -1
      case "write": return 1
      case "flush": case "end": return null
      default: return 0
    }
  }

  private truthy(v: Value): boolean {
    return v !== null && v !== false && v !== 0 && v !== ""
  }
  private toNum(v: Value): number {
    if (typeof v === "number") return v
    if (typeof v === "boolean") return v ? 1 : 0
    if (typeof v === "string") return parseFloat(v) || 0
    return 0
  }
}

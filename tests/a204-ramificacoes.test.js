// A204 ESP-14 (2027-01-01): cobertura de ramificacoes de extrairHost,
// analisarSite e validarEntrada (ISTQB CTFL v4.0). Ramificacoes:
// entrada nao texto, texto vazio, host invalido, host com esquema,
// caminho, porta e usuario; classes vazio, encurtador exato e
// subdominio, plataforma gratuita, dominio .com.br e outro; entrada
// ausente, cada campo fora das opcoes, valor ausente, valor invalido
// nas formas e valor valido.
import { describe, expect, it } from "vitest";
import { analisarSite, extrairHost, validarEntrada } from "../src/lib/regras.js";

const VALIDA = { canal: "eu-procurei", promessa: "compativel", pedido: "nenhum",
  beneficiario: "nao-houve", escada: "sem-escada", jaPagou: "nao", valor: null };

describe("A204 ramificacoes de extrairHost", () => {
  it("nao texto, vazio e host invalido devolvem vazio", () => {
    expect(extrairHost(42)).toBe("");
    expect(extrairHost("   ")).toBe("");
    expect(extrairHost("sem ponto nenhum")).toBe("");
  });
  it("esquema, usuario, porta e caminho sao removidos", () => {
    expect(extrairHost("https://user@Exemplo.COM.br:8443/vaga?x=1")).toBe("exemplo.com.br");
    expect(extrairHost("exemplo.com/caminho")).toBe("exemplo.com");
  });
});

describe("A204 ramificacoes de analisarSite", () => {
  it("cinco classes", () => {
    expect(analisarSite("").classe).toBe("vazio");
    expect(analisarSite("bit.ly/abc").classe).toBe("encurtador");
    expect(analisarSite("go.bit.ly/abc").classe).toBe("encurtador");
    expect(analisarSite("vaga.blogspot.com").classe).toBe("gratuito");
    expect(analisarSite("empresa.com.br").classe).toBe("dominio-br");
    expect(analisarSite("empresa.com").classe).toBe("outro");
  });
});

describe("A204 ramificacoes de validarEntrada", () => {
  it("entrada ausente e valida", () => {
    expect(validarEntrada(null)).toHaveLength(1);
    expect(validarEntrada(VALIDA)).toEqual([]);
    expect(validarEntrada({ ...VALIDA, valor: "" })).toEqual([]);
    expect(validarEntrada({ ...VALIDA, valor: 150 })).toEqual([]);
  });
  it("campo fora das opcoes e valor invalido", () => {
    expect(validarEntrada({ ...VALIDA, canal: "pombo" })).toHaveLength(1);
    expect(validarEntrada({ ...VALIDA, valor: -1 })).toHaveLength(1);
    expect(validarEntrada({ ...VALIDA, valor: 1000001 })).toHaveLength(1);
    expect(validarEntrada({ ...VALIDA, valor: "cem" })).toHaveLength(1);
    expect(validarEntrada({ ...VALIDA, valor: Number.NaN })).toHaveLength(1);
  });
});

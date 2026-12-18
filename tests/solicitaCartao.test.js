// ==========================================
// IDENTIFICAÇÃO DO GRUPO
// ==========================================

const grupo = 'GRUPO 12';

const integrantes = [
  'Thalyson de Sousa Batista Maia',
  'Jefferson da Rocha Teodoro',
  'Thalis Leandro Bezerra de Lima',
  'Genildo da Silva Ferreira'
];

console.log(`Executando testes do ${grupo}`);
console.log(`Integrantes: ${integrantes.join(', ')}`);

// ==========================================
// TESTES AUTOMATIZADOS
// ==========================================

jest.mock('../src/consultaCliente', () => ({
  consultarInadimplencia: jest.fn()
}));

const { consultarInadimplencia } = require('../src/consultaCliente');
const { solicitarCartao } = require('../src/solicitaCartao');

beforeEach(() => {
  consultarInadimplencia.mockReset();
});

// ==========================================
// A. VALIDAÇÃO DA IDADE
// ==========================================

describe('A. Validação da idade', () => {
  test('1. Deve lançar exceção para idade inferior a 18 anos', () => {
    expect(() =>
      solicitarCartao('João Silva', 17, '12345678900', 5000)
    ).toThrow('Idade inválida');
  });

  test('2. Deve lançar exceção para idade não inteira', () => {
    expect(() =>
      solicitarCartao('João Silva', 18.5, '12345678900', 5000)
    ).toThrow('Idade inválida');
  });

  test('3. Não deve consultar inadimplência quando a idade é inválida', () => {
    expect(() =>
      solicitarCartao('João Silva', 16, '12345678900', 5000)
    ).toThrow('Idade inválida');

    expect(consultarInadimplencia).not.toHaveBeenCalled();
  });

  test('4. Deve permitir prosseguir com idade igual a 18 anos', () => {
    consultarInadimplencia.mockReturnValue(false);

    const resultado = solicitarCartao('João Silva', 18, '12345678900', 1500);

    expect(resultado.modalidade).toBe('Padrão');
    expect(consultarInadimplencia).toHaveBeenCalled();
  });
});

// ==========================================
// B. CONSULTA DE INADIMPLÊNCIA
// ==========================================

describe('B. Consulta de inadimplência', () => {
  test('5. Deve negar solicitação de cliente inadimplente', () => {
    consultarInadimplencia.mockReturnValue(true);

    const resultado = solicitarCartao('Maria Silva', 30, '12345678900', 3000);

    expect(resultado.modalidade).toBe('Não aprovado');
    expect(resultado.limite).toBe(0);
    expect(resultado.motivo).toBe('Cliente possui inadimplência');
  });

  test('6. Deve encaminhar o CPF corretamente para a consulta', () => {
    consultarInadimplencia.mockReturnValue(false);

    const cpf = '98765432100';

    solicitarCartao('Carlos Silva', 25, cpf, 3000);

    expect(consultarInadimplencia).toHaveBeenCalledWith(cpf);
  });

  test('7. A inadimplência deve impedir aprovação mesmo com renda Premium', () => {
    consultarInadimplencia.mockReturnValue(true);

    const resultado = solicitarCartao('Ana Oliveira', 35, '12345678900', 8000);

    expect(resultado.modalidade).toBe('Não aprovado');
    expect(resultado.limite).toBe(0);
  });
});

// ==========================================
// C. ANÁLISE DA RENDA
// ==========================================

describe('C. Análise da renda', () => {
  beforeEach(() => {
    consultarInadimplencia.mockReturnValue(false);
  });

  test('8. Deve reprovar cliente com renda inferior a R$ 1.500', () => {
    const resultado = solicitarCartao(
      'Pedro Santos',
      25,
      '12345678900',
      1499.99
    );

    expect(resultado.modalidade).toBe('Não aprovado');
    expect(resultado.limite).toBe(0);
    expect(resultado.motivo).toBe('Renda insuficiente');
  });

  test('9. Deve aprovar cartão Padrão com renda de R$ 1.500', () => {
    const resultado = solicitarCartao(
      'Maria Oliveira',
      30,
      '12345678900',
      1500
    );

    expect(resultado.modalidade).toBe('Padrão');
    expect(resultado.limite).toBe(1500);
  });

  test('10. Deve aprovar cartão Padrão com renda de R$ 4.999,99', () => {
    const resultado = solicitarCartao(
      'Carlos Souza',
      28,
      '12345678900',
      4999.99
    );

    expect(resultado.modalidade).toBe('Padrão');
    expect(resultado.limite).toBe(1500);
  });

  test('11. Deve aprovar cartão Premium com renda de R$ 5.000', () => {
    const resultado = solicitarCartao('Ana Santos', 32, '12345678900', 5000);

    expect(resultado.modalidade).toBe('Premium');
    expect(resultado.limite).toBe(10000);
  });

  test('12. Deve aprovar cartão Premium com renda superior a R$ 5.000', () => {
    const resultado = solicitarCartao('João Oliveira', 40, '12345678900', 7000);

    expect(resultado.modalidade).toBe('Premium');
    expect(resultado.limite).toBe(10000);
  });
});

// ==========================================
// D. RETORNO DA FUNÇÃO
// ==========================================

describe('D. Retorno da função', () => {
  beforeEach(() => {
    consultarInadimplencia.mockReturnValue(false);
  });

  test('13. Deve retornar objeto com todos os campos obrigatórios', () => {
    const resultado = solicitarCartao(
      'Lucas Ferreira',
      27,
      '12345678900',
      3000
    );

    expect(resultado).toHaveProperty('nome');
    expect(resultado).toHaveProperty('modalidade');
    expect(resultado).toHaveProperty('limite');
    expect(resultado).toHaveProperty('motivo');

    expect(Object.keys(resultado)).toHaveLength(4);
  });

  test('14. Deve remover espaços do início e do final do nome', () => {
    const resultado = solicitarCartao(
      '   Thalyson Maia   ',
      27,
      '12345678900',
      3000
    );

    expect(resultado.nome).toBe('Thalyson Maia');
  });
});

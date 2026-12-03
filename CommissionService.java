package com.etecc.parceiros;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

/**
 * ETECC — Serviço de cálculo de comissões do programa de parceiros.
 * Rodaria como parte da API do dashboard (Spring Boot), consumido por /app/comissoes.
 */
public class CommissionService {

    public enum StatusIndicacao { EM_NEGOCIACAO, INSTALADO, CANCELADO }

    public record Referral(String cliente, StatusIndicacao status, BigDecimal valorContrato) {}

    private static final BigDecimal PERCENTUAL_COMISSAO = new BigDecimal("0.15"); // 15% do primeiro contrato

    /** Calcula a comissão de uma indicação — só é paga quando o status é INSTALADO. */
    public BigDecimal calcularComissao(Referral r) {
        if (r.status() != StatusIndicacao.INSTALADO) {
            return BigDecimal.ZERO;
        }
        return r.valorContrato()
                .multiply(PERCENTUAL_COMISSAO)
                .setScale(2, RoundingMode.HALF_UP);
    }

    /** Saldo total disponível do parceiro, somando todas as indicações instaladas. */
    public BigDecimal saldoDisponivel(List<Referral> indicacoes) {
        return indicacoes.stream()
                .map(this::calcularComissao)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    public static void main(String[] args) {
        CommissionService svc = new CommissionService();
        List<Referral> indicacoes = List.of(
                new Referral("Imob. Central", StatusIndicacao.INSTALADO, new BigDecimal("2533.33")),
                new Referral("Padaria Bom Sabor", StatusIndicacao.EM_NEGOCIACAO, new BigDecimal("1500.00")),
                new Referral("Auto Peças Rui", StatusIndicacao.CANCELADO, new BigDecimal("900.00"))
        );
        System.out.println("Saldo disponível: R$ " + svc.saldoDisponivel(indicacoes));
    }
}

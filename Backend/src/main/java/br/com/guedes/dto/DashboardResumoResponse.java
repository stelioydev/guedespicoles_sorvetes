package br.com.guedes.dto;

import java.math.BigDecimal;

public class DashboardResumoResponse {
    private long totalProdutos;
    private long produtosDisponiveis;
    private long estoqueBaixo;
    private BigDecimal valorMedio;
    private String status;

    public DashboardResumoResponse() {
    }

    public DashboardResumoResponse(long totalProdutos, long produtosDisponiveis, long estoqueBaixo,
            BigDecimal valorMedio, String status) {
        this.totalProdutos = totalProdutos;
        this.produtosDisponiveis = produtosDisponiveis;
        this.estoqueBaixo = estoqueBaixo;
        this.valorMedio = valorMedio;
        this.status = status;
    }

    public long getTotalProdutos() { return totalProdutos; }
    public void setTotalProdutos(long totalProdutos) { this.totalProdutos = totalProdutos; }
    public long getProdutosDisponiveis() { return produtosDisponiveis; }
    public void setProdutosDisponiveis(long produtosDisponiveis) { this.produtosDisponiveis = produtosDisponiveis; }
    public long getEstoqueBaixo() { return estoqueBaixo; }
    public void setEstoqueBaixo(long estoqueBaixo) { this.estoqueBaixo = estoqueBaixo; }
    public BigDecimal getValorMedio() { return valorMedio; }
    public void setValorMedio(BigDecimal valorMedio) { this.valorMedio = valorMedio; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}

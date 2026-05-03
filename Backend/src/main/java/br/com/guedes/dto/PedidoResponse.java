package br.com.guedes.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public class PedidoResponse {
    private Long id;
    private String clienteNome;
    private String clienteTelefone;
    private BigDecimal subtotal;
    private BigDecimal desconto;
    private BigDecimal totalFinal;
    private Integer totalItens;
    private String status;
    private String observacoes;
    private LocalDateTime criadoEm;
    private List<ItemResponse> itens;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getClienteNome() { return clienteNome; }
    public void setClienteNome(String clienteNome) { this.clienteNome = clienteNome; }
    public String getClienteTelefone() { return clienteTelefone; }
    public void setClienteTelefone(String clienteTelefone) { this.clienteTelefone = clienteTelefone; }
    public BigDecimal getSubtotal() { return subtotal; }
    public void setSubtotal(BigDecimal subtotal) { this.subtotal = subtotal; }
    public BigDecimal getDesconto() { return desconto; }
    public void setDesconto(BigDecimal desconto) { this.desconto = desconto; }
    public BigDecimal getTotalFinal() { return totalFinal; }
    public void setTotalFinal(BigDecimal totalFinal) { this.totalFinal = totalFinal; }
    public Integer getTotalItens() { return totalItens; }
    public void setTotalItens(Integer totalItens) { this.totalItens = totalItens; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getObservacoes() { return observacoes; }
    public void setObservacoes(String observacoes) { this.observacoes = observacoes; }
    public LocalDateTime getCriadoEm() { return criadoEm; }
    public void setCriadoEm(LocalDateTime criadoEm) { this.criadoEm = criadoEm; }
    public List<ItemResponse> getItens() { return itens; }
    public void setItens(List<ItemResponse> itens) { this.itens = itens; }

    public static class ItemResponse {
        private Long id;
        private Long produtoId;
        private String nomeReferencia;
        private Integer quantidade;
        private BigDecimal precoUnitario;
        private BigDecimal subtotalItem;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getProdutoId() { return produtoId; }
        public void setProdutoId(Long produtoId) { this.produtoId = produtoId; }
        public String getNomeReferencia() { return nomeReferencia; }
        public void setNomeReferencia(String nomeReferencia) { this.nomeReferencia = nomeReferencia; }
        public Integer getQuantidade() { return quantidade; }
        public void setQuantidade(Integer quantidade) { this.quantidade = quantidade; }
        public BigDecimal getPrecoUnitario() { return precoUnitario; }
        public void setPrecoUnitario(BigDecimal precoUnitario) { this.precoUnitario = precoUnitario; }
        public BigDecimal getSubtotalItem() { return subtotalItem; }
        public void setSubtotalItem(BigDecimal subtotalItem) { this.subtotalItem = subtotalItem; }
    }
}

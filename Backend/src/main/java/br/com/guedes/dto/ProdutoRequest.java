package br.com.guedes.dto;

import java.math.BigDecimal;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class ProdutoRequest {

    @NotBlank
    private String nome;
    private String descricao;
    @NotNull
    private BigDecimal preco;
    @NotNull
    private Integer estoque;
    private String imagemUrl;
    private Boolean disponivel;
    private Boolean destaqueHome;
    @NotBlank
    private String tipoProduto;
    private String categoriaVisual;
    @NotNull
    private Long categoriaId;

    public String getNome() { return nome; }
    public void setNome(String nome) { this.nome = nome; }
    public String getDescricao() { return descricao; }
    public void setDescricao(String descricao) { this.descricao = descricao; }
    public BigDecimal getPreco() { return preco; }
    public void setPreco(BigDecimal preco) { this.preco = preco; }
    public Integer getEstoque() { return estoque; }
    public void setEstoque(Integer estoque) { this.estoque = estoque; }
    public String getImagemUrl() { return imagemUrl; }
    public void setImagemUrl(String imagemUrl) { this.imagemUrl = imagemUrl; }
    public Boolean getDisponivel() { return disponivel; }
    public void setDisponivel(Boolean disponivel) { this.disponivel = disponivel; }
    public Boolean getDestaqueHome() { return destaqueHome; }
    public void setDestaqueHome(Boolean destaqueHome) { this.destaqueHome = destaqueHome; }
    public String getTipoProduto() { return tipoProduto; }
    public void setTipoProduto(String tipoProduto) { this.tipoProduto = tipoProduto; }
    public String getCategoriaVisual() { return categoriaVisual; }
    public void setCategoriaVisual(String categoriaVisual) { this.categoriaVisual = categoriaVisual; }
    public Long getCategoriaId() { return categoriaId; }
    public void setCategoriaId(Long categoriaId) { this.categoriaId = categoriaId; }
}

package br.com.guedes.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import br.com.guedes.dto.ProdutoRequest;
import br.com.guedes.dto.ProdutoResponse;
import br.com.guedes.entity.Categoria;
import br.com.guedes.entity.Produto;
import br.com.guedes.repository.CategoriaRepository;
import br.com.guedes.repository.ProdutoRepository;

@Service
public class ProdutoService {

    private final ProdutoRepository produtoRepository;
    private final CategoriaRepository categoriaRepository;

    public ProdutoService(ProdutoRepository produtoRepository, CategoriaRepository categoriaRepository) {
        this.produtoRepository = produtoRepository;
        this.categoriaRepository = categoriaRepository;
    }

    public List<ProdutoResponse> listarTodos() {
        return produtoRepository.findAll().stream().map(this::toResponse).toList();
    }

    public ProdutoResponse buscarPorId(Long id) {
        Produto produto = produtoRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Produto não encontrado"));
        return toResponse(produto);
    }

    public ProdutoResponse criar(ProdutoRequest request) {
        Categoria categoria = categoriaRepository.findById(request.getCategoriaId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Categoria não encontrada"));

        Produto produto = new Produto();
        aplicarRequest(produto, request, categoria);
        return toResponse(produtoRepository.save(produto));
    }

    public ProdutoResponse atualizar(Long id, ProdutoRequest request) {
        Produto produto = produtoRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Produto não encontrado"));
        Categoria categoria = categoriaRepository.findById(request.getCategoriaId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Categoria não encontrada"));

        aplicarRequest(produto, request, categoria);
        return toResponse(produtoRepository.save(produto));
    }

    public void excluir(Long id) {
        if (!produtoRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Produto não encontrado");
        }
        produtoRepository.deleteById(id);
    }

    private void aplicarRequest(Produto produto, ProdutoRequest request, Categoria categoria) {
        produto.setNome(request.getNome());
        produto.setDescricao(request.getDescricao());
        produto.setPreco(request.getPreco());
        produto.setEstoque(request.getEstoque());
        produto.setImagemUrl(request.getImagemUrl());
        produto.setDisponivel(request.getDisponivel() != null ? request.getDisponivel() : Boolean.TRUE);
        produto.setDestaqueHome(request.getDestaqueHome() != null ? request.getDestaqueHome() : Boolean.FALSE);
        produto.setTipoProduto(request.getTipoProduto());
        produto.setCategoriaVisual(request.getCategoriaVisual() != null ? request.getCategoriaVisual() : "natural");
        produto.setCategoria(categoria);
    }

    private ProdutoResponse toResponse(Produto produto) {
        ProdutoResponse response = new ProdutoResponse();
        response.setId(produto.getId());
        response.setNome(produto.getNome());
        response.setDescricao(produto.getDescricao());
        response.setPreco(produto.getPreco());
        response.setEstoque(produto.getEstoque());
        response.setImagemUrl(produto.getImagemUrl());
        response.setDisponivel(produto.getDisponivel());
        response.setDestaqueHome(produto.getDestaqueHome());
        response.setTipoProduto(produto.getTipoProduto());
        response.setCategoriaVisual(produto.getCategoriaVisual());
        if (produto.getCategoria() != null) {
            response.setCategoriaId(produto.getCategoria().getId());
            response.setCategoriaNome(produto.getCategoria().getNome());
        }
        return response;
    }
}

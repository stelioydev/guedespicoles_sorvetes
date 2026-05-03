package br.com.guedes.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import br.com.guedes.entity.Produto;

public interface ProdutoRepository extends JpaRepository<Produto, Long> {
    List<Produto> findByDisponivelTrueOrderByNomeAsc();
}

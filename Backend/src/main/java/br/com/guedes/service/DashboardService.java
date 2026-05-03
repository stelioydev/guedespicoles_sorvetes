package br.com.guedes.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

import org.springframework.stereotype.Service;

import br.com.guedes.dto.DashboardResumoResponse;
import br.com.guedes.entity.Produto;
import br.com.guedes.repository.ProdutoRepository;

@Service
public class DashboardService {

    private final ProdutoRepository produtoRepository;

    public DashboardService(ProdutoRepository produtoRepository) {
        this.produtoRepository = produtoRepository;
    }

    public DashboardResumoResponse obterResumo() {
        List<Produto> produtos = produtoRepository.findAll();

        long totalProdutos = produtos.size();
        long produtosDisponiveis = produtos.stream().filter(p -> Boolean.TRUE.equals(p.getDisponivel())).count();
        long estoqueBaixo = produtos.stream().filter(p -> p.getEstoque() != null && p.getEstoque() <= 10).count();

        BigDecimal valorMedio = produtos.stream()
                .map(Produto::getPreco)
                .filter(preco -> preco != null)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        if (totalProdutos > 0) {
            valorMedio = valorMedio.divide(BigDecimal.valueOf(totalProdutos), 2, RoundingMode.HALF_UP);
        }

        String status = totalProdutos > 0 ? "OK" : "SEM_DADOS";
        return new DashboardResumoResponse(totalProdutos, produtosDisponiveis, estoqueBaixo, valorMedio, status);
    }
}

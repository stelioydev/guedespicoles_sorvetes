package br.com.guedes.service;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import br.com.guedes.dto.PedidoRequest;
import br.com.guedes.dto.PedidoResponse;
import br.com.guedes.entity.Pedido;
import br.com.guedes.entity.PedidoItem;
import br.com.guedes.entity.Produto;
import br.com.guedes.repository.PedidoRepository;
import br.com.guedes.repository.ProdutoRepository;

@Service
public class PedidoService {

    private final PedidoRepository pedidoRepository;
    private final ProdutoRepository produtoRepository;

    public PedidoService(PedidoRepository pedidoRepository, ProdutoRepository produtoRepository) {
        this.pedidoRepository = pedidoRepository;
        this.produtoRepository = produtoRepository;
    }

    public PedidoResponse criar(PedidoRequest request) {
        Pedido pedido = new Pedido();
        pedido.setClienteNome(request.getClienteNome());
        pedido.setClienteTelefone(request.getClienteTelefone());
        pedido.setSubtotal(request.getSubtotal());
        pedido.setDesconto(request.getDesconto() != null ? request.getDesconto() : BigDecimal.ZERO);
        pedido.setTotalFinal(request.getTotalFinal());
        pedido.setTotalItens(request.getTotalItens());
        pedido.setObservacoes(request.getObservacoes());
        pedido.setStatus("NOVO");

        for (PedidoRequest.ItemRequest itemRequest : request.getItens()) {
            PedidoItem item = new PedidoItem();
            item.setNomeReferencia(itemRequest.getNome());
            item.setQuantidade(itemRequest.getQuantidade());
            item.setPrecoUnitario(itemRequest.getPrecoUnitario());
            item.setSubtotalItem(itemRequest.getPrecoUnitario()
                    .multiply(BigDecimal.valueOf(itemRequest.getQuantidade())));

            if (itemRequest.getProdutoId() != null) {
                Produto produto = produtoRepository.findById(itemRequest.getProdutoId())
                        .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Produto não encontrado"));
                item.setProduto(produto);
                if (item.getNomeReferencia() == null || item.getNomeReferencia().isBlank()) {
                    item.setNomeReferencia(produto.getNome());
                }
            }
            pedido.adicionarItem(item);
        }

        return toResponse(pedidoRepository.save(pedido));
    }

    public List<PedidoResponse> listarTodos() {
        return pedidoRepository.findAll().stream().map(this::toResponse).toList();
    }

    private PedidoResponse toResponse(Pedido pedido) {
        PedidoResponse response = new PedidoResponse();
        response.setId(pedido.getId());
        response.setClienteNome(pedido.getClienteNome());
        response.setClienteTelefone(pedido.getClienteTelefone());
        response.setSubtotal(pedido.getSubtotal());
        response.setDesconto(pedido.getDesconto());
        response.setTotalFinal(pedido.getTotalFinal());
        response.setTotalItens(pedido.getTotalItens());
        response.setStatus(pedido.getStatus());
        response.setObservacoes(pedido.getObservacoes());
        response.setCriadoEm(pedido.getCriadoEm());
        response.setItens(pedido.getItens().stream().map(item -> {
            PedidoResponse.ItemResponse itemResponse = new PedidoResponse.ItemResponse();
            itemResponse.setId(item.getId());
            itemResponse.setNomeReferencia(item.getNomeReferencia());
            itemResponse.setQuantidade(item.getQuantidade());
            itemResponse.setPrecoUnitario(item.getPrecoUnitario());
            itemResponse.setSubtotalItem(item.getSubtotalItem());
            if (item.getProduto() != null) {
                itemResponse.setProdutoId(item.getProduto().getId());
            }
            return itemResponse;
        }).toList());
        return response;
    }
}

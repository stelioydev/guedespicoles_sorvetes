package br.com.guedes.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import br.com.guedes.entity.Pedido;

public interface PedidoRepository extends JpaRepository<Pedido, Long> {
}

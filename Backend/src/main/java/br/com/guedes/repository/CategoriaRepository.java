package br.com.guedes.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import br.com.guedes.entity.Categoria;

public interface CategoriaRepository extends JpaRepository<Categoria, Long> {
}

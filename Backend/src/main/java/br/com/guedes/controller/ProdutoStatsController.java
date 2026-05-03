package br.com.guedes.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/produtos")
@CrossOrigin("*")
public class ProdutoStatsController {

    private final JdbcTemplate jdbcTemplate;

    public ProdutoStatsController(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @PostMapping("/clique/{id}")
    public ResponseEntity<Void> registrarClique(@PathVariable Long id) {
        jdbcTemplate.update("""
            INSERT INTO produto_cliques (produto_id, quantidade)
            VALUES (?, 1)
            ON DUPLICATE KEY UPDATE quantidade = quantidade + 1
        """, id);

        return ResponseEntity.ok().build();
    }

    @GetMapping("/ranking")
    public ResponseEntity<List<Map<String, Object>>> ranking() {
        List<Map<String, Object>> dados = jdbcTemplate.queryForList("""
            SELECT p.id, p.nome, p.imagem_url, pc.quantidade
            FROM produto_cliques pc
            JOIN produtos p ON p.id = pc.produto_id
            ORDER BY pc.quantidade DESC
            LIMIT 5
        """);

        return ResponseEntity.ok(dados);
    }
}

# Guedes Backend

Projeto Spring Boot 3 + Java 17 + MySQL, sem Lombok.

## Como rodar no Eclipse

1. Importe como **Existing Maven Project**.
2. Confirme que o MySQL local está ativo.
3. Abra `src/main/resources/application.properties`.
4. Ajuste a senha se seu MySQL tiver senha.
5. Rode a classe `GuedesBackendApplication`.

## Endpoints de teste

- `GET http://localhost:8080/api/teste`
- `GET http://localhost:8080/api/produtos`
- `GET http://localhost:8080/api/dashboard/resumo`
- `GET http://localhost:8080/api/pedidos`
- `POST http://localhost:8080/api/auth/login`

## Login inicial

Usa o usuário já inserido no banco:

- email: `admin@guedespicoles.com`
- senha: `123456`

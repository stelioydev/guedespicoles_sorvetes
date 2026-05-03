package br.com.guedes.dto;

public class LoginResponse {
    private String token;
    private UsuarioResumo usuario;

    public LoginResponse() {
    }

    public LoginResponse(String token, UsuarioResumo usuario) {
        this.token = token;
        this.usuario = usuario;
    }

    public String getToken() { return token; }
    public void setToken(String token) { this.token = token; }
    public UsuarioResumo getUsuario() { return usuario; }
    public void setUsuario(UsuarioResumo usuario) { this.usuario = usuario; }

    public static class UsuarioResumo {
        private Long id;
        private String nome;
        private String email;
        private String perfil;

        public UsuarioResumo() {
        }

        public UsuarioResumo(Long id, String nome, String email, String perfil) {
            this.id = id;
            this.nome = nome;
            this.email = email;
            this.perfil = perfil;
        }

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getNome() { return nome; }
        public void setNome(String nome) { this.nome = nome; }
        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        public String getPerfil() { return perfil; }
        public void setPerfil(String perfil) { this.perfil = perfil; }
    }
}

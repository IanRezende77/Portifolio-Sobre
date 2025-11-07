document.getElementById('contactForm').addEventListener('submit', function(event) {
    event.preventDefault();
    
    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const subject = document.getElementById('subject').value.trim();
    const message = document.getElementById('message').value.trim();
    const errorMessage = document.getElementById('errorMessage');
    
    errorMessage.style.display = 'none';
    
    if (!name || !email || !subject || !message) {
        errorMessage.textContent = 'Por favor, preencha todos os campos.';
        errorMessage.style.display = 'block';
        return;
    }
    
    // Simulação de envio (substitua por integração real, ex.: fetch para API)
    alert('Mensagem enviada com sucesso!');
    
    // Limpar formulário
    this.reset();
})
let check = document.getElementById("check")
const body = document.body;
function dark(){
    if (check.checked) {
        document.body.classList.add("darkmode")
        localStorage.setItem("modo", "escuro")
    }
    else{
        document.body.classList.remove("darkmode")
        localStorage.setItem("modo", "claro")
    }
}
addEventListener("DOMContentLoaded", ()=>{
    let status = localStorage.getItem("modo")
    if (status === "escuro") {
        check.checked = true
    }else{
        check.checked = false
    }
    dark()
})
window.addEventListener('load', function() {
    const elements = document.querySelectorAll('.animate-fade-in,.animate-slide-right');
    elements.forEach((el, index) => {
        setTimeout(() => {
            el.style.animationDelay = `${index * 0.2}s`; // Delay escalonado para efeito cascata
            el.classList.add('animate-fade-in'); // Garante que a classe seja aplicada
        }, 100);
    });
});
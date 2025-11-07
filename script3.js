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

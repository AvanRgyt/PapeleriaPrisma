
let carrito = [];

function agregarCarrito(boton) {

    let producto, nombre, precioTexto, precio, cantidad, encontrado;

    producto = boton.closest(".producto");
    nombre = producto.querySelector("h3").textContent.trim();
    precioTexto = producto.querySelector("span").textContent;
    precio = parseFloat(precioTexto.replace(/[^0-9.]/g, ""));
    cantidad = Number(producto.querySelector(".cantidad-producto").value);

    if (nombre === "" || !Number.isFinite(precio) || precio <= 0) {
        alert("No se pudo obtener el producto o su precio.");
        return;
    }

    if (!Number.isInteger(cantidad) || cantidad < 1 || cantidad > 99) {
        alert("La cantidad debe estar entre 1 y 99.");
        return;
    }

    encontrado = carrito.find(item => item.nombre === nombre);

    if (encontrado) {

        if (encontrado.cantidad + cantidad > 99) {
            alert("No puedes agregar más de 99 unidades del mismo producto.");
            return;
        }

        encontrado.cantidad += cantidad;

    } else {

        carrito.push({
            nombre: nombre,
            precio: precio,
            cantidad: cantidad
        });

    }

    actualizarCarrito();

    document.getElementById("panel-carrito").classList.add("abierto");

    producto.querySelector(".cantidad-producto").value = 1;

}

function actualizarCarrito() {

    let lista, contador, total;

    lista = document.getElementById("lista-carrito");
    contador = 0;
    total = 0;

    lista.innerHTML = "";

    carrito.forEach(function(item, indice) {

        let elemento, boton;

        elemento = document.createElement("li");

        elemento.textContent = item.nombre +
            " / Cantidad: " + item.cantidad +
            " / Precio: $" + (item.precio * item.cantidad).toFixed(2);

        boton = document.createElement("button");
        boton.textContent = "Quitar";
        boton.type = "button";
        boton.className = "btn-quitar";

        boton.onclick = function() {
            quitarProducto(indice);
        };

        elemento.appendChild(boton);
        lista.appendChild(elemento);

        contador += item.cantidad;
        total += item.precio * item.cantidad;

    });

    document.getElementById("contador").textContent = contador;
    document.getElementById("total-carrito").textContent = total.toFixed(2);

}

function quitarProducto(indice) {

    carrito.splice(indice, 1);
    actualizarCarrito();

}

function mostrarCarrito() {

    document.getElementById("panel-carrito").classList.toggle("abierto");

}

function vaciarCarrito() {

    if (carrito.length === 0) {
        alert("El carrito ya está vacío.");
        return;
    }

    carrito = [];

    actualizarCarrito();

    document.getElementById("panel-carrito").classList.remove("abierto");

    document.querySelectorAll(".cantidad-producto").forEach(function(input) {
        input.value = 1;
    });

}

function continuarPedido() {

    if (carrito.length === 0) {
        alert("Tu carrito está vacío.");
        return;
    }

    sessionStorage.setItem("carritoPedido", JSON.stringify(carrito));

    window.location.href = "pedidos.html";

}
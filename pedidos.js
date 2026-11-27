let pedido = [];

function iniciarPedido() {

    let carritoGuardado;

    carritoGuardado = sessionStorage.getItem("carritoPedido");

    if (carritoGuardado !== null) {

        try {

            pedido = JSON.parse(carritoGuardado);

            if (!Array.isArray(pedido)) {
                pedido = [];
            }

            pedido = pedido.filter(function(item) {

                return item &&
                    typeof item.nombre === "string" &&
                    item.nombre !== "" &&
                    Number.isInteger(item.cantidad) &&
                    item.cantidad >= 1 &&
                    item.cantidad <= 99 &&
                    Number.isFinite(item.precio) &&
                    item.precio > 0;

            });

        } catch (error) {

            pedido = [];

        }

        sessionStorage.removeItem("carritoPedido");

    }

    actualizarPedido();

}

function agregarProducto() {

    let producto, nombre, precio, cantidad, encontrado;

    producto = document.getElementById("producto");
    nombre = producto.value;
    cantidad = parseInt(document.getElementById("cantidad").value);

    if (nombre === "" || isNaN(cantidad) || cantidad < 1 || cantidad > 99) {
        alert("Selecciona un producto y escribe una cantidad entre 1 y 99.");
        return;
    }

    precio = parseFloat(
        producto.options[producto.selectedIndex].dataset.precio
    );

    encontrado = pedido.find(item => item.nombre === nombre);

    if (encontrado) {

        if (encontrado.cantidad + cantidad > 99) {
            alert("No puedes agregar más de 99 unidades del mismo producto.");
            return;
        }

        encontrado.cantidad += cantidad;

    } else {

        pedido.push({
            nombre: nombre,
            precio: precio,
            cantidad: cantidad
        });

    }

    actualizarPedido();

    producto.value = "";
    document.getElementById("cantidad").value = 1;

}

function actualizarPedido() {

    let lista, total;

    lista = document.getElementById("lista-pedido");
    total = 0;

    lista.innerHTML = "";

    pedido.forEach(function(item, indice) {

        let elemento, subtotal, boton;

        subtotal = item.precio * item.cantidad;

        elemento = document.createElement("li");

        elemento.textContent = item.nombre +
            " / Cantidad: " + item.cantidad +
            " / Precio: $" + subtotal.toFixed(2);

        boton = document.createElement("button");
        boton.type = "button";
        boton.textContent = "Quitar";
        boton.className = "boton-eliminar";

        boton.onclick = function() {
            eliminarProducto(indice);
        };

        elemento.appendChild(boton);
        lista.appendChild(elemento);

        total += subtotal;

    });

    document.getElementById("total-pedido").textContent = total.toFixed(2);

    document.getElementById("pedido").value = JSON.stringify(pedido);

    if (pedido.length === 0) {
        document.getElementById("pedido-vacio").style.display = "block";
    } else {
        document.getElementById("pedido-vacio").style.display = "none";
    }

}

function eliminarProducto(indice) {

    pedido.splice(indice, 1);
    actualizarPedido();

}

document.getElementById("formulario-pedido").addEventListener("submit", function(event) {

    if (pedido.length === 0) {

        event.preventDefault();

        alert("Agrega al menos un producto a tu pedido.");

        return;

    }

    document.getElementById("pedido").value = JSON.stringify(pedido);

});

iniciarPedido();
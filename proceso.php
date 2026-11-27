<?php

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    die("No se recibieron datos del pedido.");
}

$conexion = new mysqli("localhost", "root", "", "papeleria_prisma");

if ($conexion->connect_error) {
    die("Error de conexion con la base de datos.");
}

$conexion->set_charset("utf8mb4");

$nombre = trim($_POST["nombre"] ?? "");
$correo = trim($_POST["correo"] ?? "");
$telefono = trim($_POST["telefono"] ?? "");
$comentarios = trim($_POST["comentarios"] ?? "");
$pedido = json_decode($_POST["pedido"] ?? "", true);

if (
    $nombre === "" ||
    !filter_var($correo, FILTER_VALIDATE_EMAIL) ||
    $telefono === "" ||
    !is_array($pedido) ||
    count($pedido) === 0
) {
    die("Faltan datos o el pedido no es valido.");
}

$precios = [
    "Cuaderno profesional" => 45,
    "Libreta italiana" => 30,
    "Cuaderno cuadro chico" => 38,
    "Cuaderno cuadro grande" => 38,
    "Block de notas" => 25,
    "Agenda escolar" => 65,
    "Bolígrafo azul" => 8,
    "Bolígrafo negro" => 8,
    "Lápiz HB" => 6,
    "Portaminas" => 20,
    "Goma de borrar" => 7,
    "Sacapuntas" => 10,
    "Caja de colores" => 35,
    "Plumones" => 42,
    "Marcatextos" => 12,
    "Crayones" => 28,
    "Acuarelas" => 32,
    "Pinceles" => 25,
    "Tijeras" => 18,
    "Pegamento en barra" => 15,
    "Folder tamaño carta" => 9,
    "Regla de 30 cm" => 12,
    "Engrapadora" => 55,
    "Mochila escolar" => 250
];

$total = 0;

foreach ($pedido as $item) {

    $nombreProducto = $item["nombre"] ?? "";
    $cantidad = $item["cantidad"] ?? 0;

    if (
        !isset($precios[$nombreProducto]) ||
        !is_numeric($cantidad) ||
        $cantidad < 1 ||
        $cantidad > 99 ||
        (int)$cantidad != $cantidad
    ) {
        die("Producto o cantidad no valida.");
    }

    $total += $precios[$nombreProducto] * (int)$cantidad;

}

$conexion->begin_transaction();

$sql = "INSERT INTO pedidos
        (nombre, correo, telefono, comentarios, total)
        VALUES (?, ?, ?, ?, ?)";

$consulta = $conexion->prepare($sql);

if (!$consulta) {
    $conexion->rollback();
    die("Error al preparar el pedido.");
}

$consulta->bind_param(
    "ssssd",
    $nombre,
    $correo,
    $telefono,
    $comentarios,
    $total
);

if (!$consulta->execute()) {
    $conexion->rollback();
    die("Error al guardar el pedido.");
}

$idPedido = $conexion->insert_id;

$sql = "INSERT INTO detalle_pedido
        (pedido_id, producto, precio, cantidad, subtotal)
        VALUES (?, ?, ?, ?, ?)";

$consulta = $conexion->prepare($sql);

if (!$consulta) {
    $conexion->rollback();
    die("Error al preparar los productos.");
}

foreach ($pedido as $item) {

    $nombreProducto = $item["nombre"];
    $cantidad = (int)$item["cantidad"];
    $precio = $precios[$nombreProducto];
    $subtotal = $precio * $cantidad;

    $consulta->bind_param(
        "isdid",
        $idPedido,
        $nombreProducto,
        $precio,
        $cantidad,
        $subtotal
    );

    if (!$consulta->execute()) {
        $conexion->rollback();
        die("Error al guardar los productos.");
    }

}

$conexion->commit();
$conexion->close();

?>

<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Pedido recibido</title>
    <link rel="stylesheet" href="css/estilos.css">
</head>
<body>

    <main class="form-pedido">

        <h2>¡Pedido realizado correctamente!</h2>

        <p>Gracias por tu compra en Papelería Prisma.</p>

        <p>
            <strong>Folio:</strong>
            <?php echo $idPedido; ?>
        </p>

        <p>
            <strong>Nombre:</strong>
            <?php echo htmlspecialchars($nombre, ENT_QUOTES, "UTF-8"); ?>
        </p>

        <h3>Productos solicitados</h3>

        <ul>
            <?php foreach ($pedido as $item): ?>

                <li>
                    <?php echo htmlspecialchars($item["nombre"], ENT_QUOTES, "UTF-8"); ?>
                    - Cantidad: <?php echo (int)$item["cantidad"]; ?>
                </li>

            <?php endforeach; ?>
        </ul>

        <h3>Total: $<?php echo number_format($total, 2); ?></h3>

        <a href="index.html">Volver al inicio</a>

    </main>

</body>
</html>
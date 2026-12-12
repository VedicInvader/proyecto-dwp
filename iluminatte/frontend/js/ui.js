// ================= ALERTAS PRO =================

function alertSuccess(msg) {
    return Swal.fire({
        icon: "success",
        title: "Éxito",
        text: msg,
        confirmButtonColor: "#2563eb"
    });
}

function alertError(msg) {
    return Swal.fire({
        icon: "error",
        title: "Error",
        text: msg,
        confirmButtonColor: "#dc2626"
    });
}

function alertConfirm(msg) {
    return Swal.fire({
        icon: "warning",
        title: "¿Estás seguro?",
        text: msg,
        showCancelButton: true,
        confirmButtonText: "Sí",
        cancelButtonText: "Cancelar",
        confirmButtonColor: "#dc2626",
        cancelButtonColor: "#6b7280"
    });
}

// ================= GLOBAL =================
window.alertSuccess = alertSuccess;
window.alertError = alertError;
window.alertConfirm = alertConfirm;
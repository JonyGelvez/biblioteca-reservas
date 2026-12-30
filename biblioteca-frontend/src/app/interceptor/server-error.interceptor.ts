import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { catchError, EMPTY, retry, throwError, timer } from 'rxjs';
import { environment } from '../../environments/environment';

// Muestra en pantalla el mensaje que envia el control global de excepciones del backend
export const serverErrorInterceptor: HttpInterceptorFn = (req, next) => {

    const snackBar = inject(MatSnackBar);
    const retryCount = req.method === 'GET' ? environment.RETRY : 0;

    return next(req).pipe(
        // Solo se reintenta si el servidor no respondio o fallo; un 404 no cambia al repetirlo
        retry({
            count: retryCount,
            delay: (err: HttpErrorResponse) =>
                err.status === 0 || err.status >= 500 ? timer(1000) : throwError(() => err)
        }),
        catchError((err: HttpErrorResponse) => {
            const message = err.status === 0
                ? 'No hay conexión con el backend'
                : err.error?.message ?? 'Ocurrió un error inesperado';

            snackBar.open(message, `ERROR ${err.status || ''}`.trim(), { duration: 5000 });
            return EMPTY;
        })
    );
};

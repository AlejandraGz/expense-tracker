import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CurrencyPipe, NgClass } from '@angular/common';

type Categoria = 'Comida' | 'Transporte' | 'Arriendo' | 'Servicios' | 'Social' | 'Nomina' | 'Ingresos extras' | 'Otros';
type TipoMovimiento = 'gasto' | 'ingreso';
type Movimiento = {
  id: number,
  monto: number,
  descripcion: string,
  categoria: Categoria,
  fecha: string,
  tipo: TipoMovimiento
};
@Component({
  selector: 'app-expense-tracker',
  imports: [FormsModule, CurrencyPipe, NgClass],
  templateUrl: './expense-tracker.html',
  styleUrl: './expense-tracker.css',
})
export class ExpenseTracker implements OnInit {

  movimientos: Movimiento[] = []; // movimientos: gasto o ingreso
  categoriasGastos: Categoria[] = [
    'Comida',
    'Transporte',
    'Arriendo',
    'Servicios',
    'Social',
    'Otros'
  ];
  categoriasIngresos: Categoria[] = [
    'Nomina',
    'Ingresos extras',
    'Otros'
  ]

  filtroFechas = [
    'Todo',
    'Hoy',
    'Ayer',
    'Esta semana',
    'Semana pasada',
    'Este mes',
    'Mes pasado',
    'Este año',
    'Año pasado'
  ];
  nuevoMonto: number | null = null;
  nuevaDescripcion: string = '';
  nuevaCategoria: Categoria | '' = '';
  nuevaFecha: string = '';
  tipoMovimiento: TipoMovimiento | '' = 'gasto';

  filtroActual: string = 'Este mes';

  total: number = 0;

  gastosFiltrados: any[] = [];
  ingresosFiltrados: any[] = [];
  gastosIngresosFiltrados: any[] = [];

  // Falta Filtrar por categoría
  // Mostrar total por categoría
  // editar

  ngOnInit(): void {
    const guardarMovimiento = localStorage.getItem('gastos');
    if (guardarMovimiento) {
      this.movimientos = JSON.parse(guardarMovimiento)
    }
    this.obtenerFecha();
    this.filtrarMovimientos();
  }
  //Funciones generales gastos e ingresos
  agregarEntrada() {
    if (this.nuevoMonto &&
      this.nuevoMonto >= 0 &&
      this.nuevaDescripcion.trim() !== '' &&
      this.nuevaCategoria !== '' &&
      this.nuevaFecha !== '' &&
      this.tipoMovimiento !== ''
    ) {
      this.movimientos.push({
        id: Date.now(),
        monto: Number(this.nuevoMonto),
        descripcion: this.nuevaDescripcion.trim(),
        categoria: this.nuevaCategoria as Categoria,
        fecha: this.nuevaFecha.split('T')[0],
        tipo: this.tipoMovimiento as TipoMovimiento
      });

    }
    this.nuevoMonto = null;
    this.nuevaDescripcion = '';
    this.nuevaCategoria = '';
    this.nuevaFecha = '';
    this.tipoMovimiento = 'gasto';

    this.obtenerGastosLocalStorage()
    this.obtenerFecha();
    this.filtrarMovimientos();
  }
  eliminarEntrada(entrada: any) {
    this.movimientos = this.movimientos.filter(g => g !== entrada);
    this.obtenerGastosLocalStorage()
    this.filtrarMovimientos();
  }
  editarEntrada(gasto: any) {

    this.obtenerGastosLocalStorage()
    this.obtenerFecha();
    this.filtrarMovimientos();
  }
  totalEntradas(tipo: TipoMovimiento) {
    this.total = 0;
    const lista = this.obtenerListaPorTipo(tipo);
    lista.forEach(g => {
      this.total = this.total + g.monto
    });
    return this.total
  }
  filtrarMovimientos() {
    const hoy = this.normalizarFecha(new Date()); //quita horas para comparar solo días

    let inicio: Date | null = null;
    let fin: Date | null = null;

    switch (this.filtroActual) {
      case 'Hoy':
        inicio = hoy;
        fin = hoy;
        break;

      case 'Ayer':
        inicio = new Date(hoy);
        inicio.setDate(hoy.getDate() - 1);
        fin = inicio;
        break;

      case 'Esta semana':
        inicio = new Date(hoy);
        inicio.setDate(hoy.getDate() - hoy.getDay());
        fin = hoy;
        break;

      case 'Semana pasada':
        fin = new Date(hoy);
        fin.setDate(hoy.getDate() - hoy.getDay() - 1);

        inicio = new Date(fin);
        inicio.setDate(fin.getDate() - 6);
        break;

      case 'Este mes':
        inicio = new Date(hoy.getFullYear(), hoy.getMonth(), 1);
        fin = hoy;
        break;

      case 'Mes pasado':
        inicio = new Date(hoy.getFullYear(), hoy.getMonth() - 1, 1);
        fin = new Date(hoy.getFullYear(), hoy.getMonth(), 0);
        break;

      case 'Este año':
        inicio = new Date(hoy.getFullYear(), 0, 1);
        fin = hoy;
        break;

      case 'Año pasado':
        inicio = new Date(hoy.getFullYear() - 1, 0, 1);
        fin = new Date(hoy.getFullYear() - 1, 11, 31);
        break;

      default:
        inicio = null;
        fin = null;
    }
    this.gastosIngresosFiltrados = this.movimientos.filter(g => {
      if (!inicio || !fin) return true; //true -> TODO SE QUEDA/MUESTRA

      const fecha = this.normalizarFecha(this.parseFechaLocal(g.fecha));
      return fecha >= inicio && fecha <= fin;
      //true -> el elemento SE QUEDA/MUESTRA
      //false -> el elemento SE ELIMINA/NO SE MUESTRA
    });
  }
  // Funciones auxiliares
  obtenerGastosLocalStorage() {
    localStorage.setItem('gastos', JSON.stringify(this.movimientos))
  }
  obtenerFecha() {
    const hoy = new Date();
    const year = hoy.getFullYear();
    const month = String(hoy.getMonth() + 1).padStart(2, '0');
    const day = String(hoy.getDate()).padStart(2, '0');

    this.nuevaFecha = `${year}-${month}-${day}`;
  }
  seleccionarFiltroFecha(fecha: string) {
    this.filtroActual = fecha;
    this.filtrarMovimientos();
  }
  parseFechaLocal(fechaStr: string): Date {
    const [year, month, day] = fechaStr.split('-').map(Number);
    return new Date(year, month - 1, day);
  }
  normalizarFecha(fecha: Date): Date { //quita horas para comparar solo días
    return new Date(fecha.getFullYear(), fecha.getMonth(), fecha.getDate());
  }
  obtenerListaPorTipo(tipo: TipoMovimiento) {
    return this.gastosIngresosFiltrados.filter(g => g.tipo === tipo);
  }
  entradaMinima(tipo: TipoMovimiento) {
    const lista = this.obtenerListaPorTipo(tipo);
    if (lista.length === 0) return 0;
    return Math.min(...lista.map(g => g.monto));
  }
  entradaMaxima(tipo: TipoMovimiento) {
    const lista = this.obtenerListaPorTipo(tipo);
    if (lista.length === 0) return 0;
    return Math.max(...lista.map(g => g.monto));
  }
  seleccionarGastoIngreso(tipo: TipoMovimiento) {
    this.tipoMovimiento = tipo;
  }
}

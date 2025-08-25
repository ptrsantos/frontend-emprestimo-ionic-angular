import { Injectable } from '@angular/core';
import jsPDF from 'jspdf';
import { SimulacaoResponse } from '../models/simulacao.model';

@Injectable({
  providedIn: 'root'
})
export class PdfService {

  gerarPdfSimulacao(simulacao: SimulacaoResponse): void {
    const doc = new jsPDF();
    
    // Header CAIXA
    doc.setFontSize(20);
    doc.setFont('helvetica', 'bold');
    doc.text('CAIXA ECONÔMICA FEDERAL', 20, 25);
    
    doc.setFontSize(16);
    doc.text('Simulação de Empréstimo', 20, 35);
    
    // Linha separadora
    doc.setLineWidth(0.5);
    doc.line(20, 40, 190, 40);
    
    let yPos = 55;
    
    // Dados da simulação
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('Dados da Simulação:', 20, yPos);
    
    yPos += 10;
    doc.setFont('helvetica', 'normal');
    doc.text(`Produto: ${simulacao.produto}`, 20, yPos);
    yPos += 7;
    doc.text(`Valor solicitado: R$ ${simulacao.valorEmprestimo.toLocaleString('pt-BR', {minimumFractionDigits: 2})}`, 20, yPos);
    yPos += 7;
    doc.text(`Prazo: ${simulacao.numeroMeses} meses`, 20, yPos);
    yPos += 7;
    doc.text(`Taxa efetiva mensal: ${(simulacao.taxaJuros * 100).toFixed(2)}%`, 20, yPos);
    yPos += 7;
    doc.text(`Parcela mensal: R$ ${simulacao.valorParcela.toLocaleString('pt-BR', {minimumFractionDigits: 2})}`, 20, yPos);
    yPos += 7;
    doc.text(`Valor total com juros: R$ ${simulacao.valorTotal.toLocaleString('pt-BR', {minimumFractionDigits: 2})}`, 20, yPos);
    
    yPos += 15;
    
    // Memória de cálculo
    doc.setFont('helvetica', 'bold');
    doc.text('Memória de Cálculo:', 20, yPos);
    
    yPos += 10;
    doc.setFont('helvetica', 'normal');
    
    simulacao.parcelas.forEach((parcela) => {
      if (yPos > 270) {
        doc.addPage();
        yPos = 20;
      }
      
      const texto = `Mês ${parcela.mes}: Juros R$ ${parcela.juros.toLocaleString('pt-BR', {minimumFractionDigits: 2})} | ` +
                   `Amortização R$ ${parcela.amortizacao.toLocaleString('pt-BR', {minimumFractionDigits: 2})} | ` +
                   `Saldo: R$ ${parcela.saldoDevedor.toLocaleString('pt-BR', {minimumFractionDigits: 2})}`;
      
      doc.text(texto, 20, yPos);
      yPos += 7;
    });
    
    // Footer
    const pageCount = doc.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setFont('helvetica', 'normal');
      doc.text(`Página ${i} de ${pageCount}`, 20, 290);
      doc.text(`Gerado em: ${new Date().toLocaleString('pt-BR')}`, 150, 290);
    }
    
    // Salvar PDF
    const nomeArquivo = `simulacao_${simulacao.produto.replace(/\s+/g, '_')}_${new Date().getTime()}.pdf`;
    doc.save(nomeArquivo);
  }
}
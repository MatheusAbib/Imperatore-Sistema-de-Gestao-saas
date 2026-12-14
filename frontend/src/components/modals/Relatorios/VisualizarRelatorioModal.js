import React from 'react';
import { Button, DataTable, Modal, ModalBody, ModalClose, ModalFooter, ModalHeader } from '../../ui';
import { FiX } from 'react-icons/fi';

export default function VisualizarRelatorioModal({ fecharPreview, previewData }) {
    return (
        <Modal className="modal modal-large rel-preview" onClose={fecharPreview} >
                        <ModalHeader className="modal-header">
                            <h3>Prévia - {previewData.titulo}</h3>
                            <ModalClose className="modal-close" onClick={fecharPreview}>
                                <FiX size={20} />
                            </ModalClose>
                        </ModalHeader>
                        <ModalBody className="modal-body">
                            <p className="rel-preview-info">
                                {previewData.total ? `Mostrando ${previewData.dados.length} de ${previewData.total} registros` : 'Nenhum registro disponível.'}
                            </p>
                            <DataTable className="table-responsive">
                                <table>
                                    <thead>
                                        <tr>
                                            {previewData.cabecalho.map(col => (
                                                <th key={col}>{col}</th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {previewData.dados.map((row, idx) => (
                                            <tr key={idx}>
                                                {row.map((cell, i) => (
                                                    <td key={i}>{cell}</td>
                                                ))}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </DataTable>
                        </ModalBody>
                        <ModalFooter className="modal-footer">
                            <Button className="btn btn-secondary" onClick={fecharPreview}>Fechar</Button>
                        </ModalFooter>
                    </Modal>
    );
}

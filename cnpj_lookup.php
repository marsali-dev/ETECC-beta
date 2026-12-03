<?php
/**
 * ETECC — Proxy de consulta de CNPJ
 * Endpoint: GET /api/cnpj.php?cnpj=00000000000000
 * Consome a BrasilAPI/ReceitaWS no servidor (evita CORS e expõe cache próprio).
 */
header('Content-Type: application/json; charset=utf-8');

$cnpj = preg_replace('/\D/', '', $_GET['cnpj'] ?? '');
if (strlen($cnpj) !== 14) {
    http_response_code(400);
    echo json_encode(['erro' => 'CNPJ inválido']);
    exit;
}

// Cache simples em arquivo (24h) para não bater na API a cada request
$cacheFile = __DIR__ . "/cache/{$cnpj}.json";
if (file_exists($cacheFile) && (time() - filemtime($cacheFile)) < 86400) {
    echo file_get_contents($cacheFile);
    exit;
}

$ch = curl_init("https://brasilapi.com.br/api/cnpj/v1/{$cnpj}");
curl_setopt_array($ch, [
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_TIMEOUT => 8,
]);
$resp = curl_exec($ch);
$status = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

if ($status !== 200) {
    http_response_code(502);
    echo json_encode(['erro' => 'Não foi possível consultar a Receita Federal no momento']);
    exit;
}

$data = json_decode($resp, true);
$out = [
    'razao_social' => $data['razao_social'] ?? null,
    'endereco'     => trim(($data['logradouro'] ?? '') . ', ' . ($data['numero'] ?? '') . ' — ' . ($data['municipio'] ?? '') . '/' . ($data['uf'] ?? '')),
    'ramo'         => $data['cnae_fiscal_descricao'] ?? null,
];

@mkdir(__DIR__ . '/cache', 0755, true);
file_put_contents($cacheFile, json_encode($out));

echo json_encode($out);

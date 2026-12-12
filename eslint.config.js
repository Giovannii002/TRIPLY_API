import stylistic from '@stylistic/eslint-plugin';

export default [
	{ ignores: ['**/node_modules/**', 'generated/**'] },
	{
		files: ['**/*.js'],
		plugins: { '@stylistic': stylistic },
		rules: {
			'@stylistic/indent': ['error', 'tab'],
			'@stylistic/no-mixed-spaces-and-tabs': 'error',
		},
	},
];

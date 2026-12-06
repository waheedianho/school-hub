export default {
    extends: ['@commitlint/config-conventional'],
    rules: {
        'type-enum': [
            2,
            'always',
            [
                'feat',
                'fix',
                'docs',
                'style',
                'refactor',
                'perf',
                'test',
                'build',
                'ci',
                'chore',
                'revert',
                'favicon'
            ],
        ],
        'scope-enum': [
            2,
            'always',
            [
                'auth',
                'student',
                'teacher',
                'school',
                'admin',
                'shared',
                'api',
                'nx',
                'config',
                'favicon'
            ],
        ],
        'subject-case': [2, 'never', ['sentence-case', 'start-case', 'pascal-case', 'upper-case']],
    },
};
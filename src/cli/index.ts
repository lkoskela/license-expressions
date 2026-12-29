#!/usr/bin/env node

import * as process from 'process'

import { parse } from '../parser'
import validate from '../validator'
import normalize from '../normalizer'
import { parseCLIOptions, CLIOptions, usage } from './options'


const formatJSON = (result: unknown, { options }: CLIOptions): string => {
    const compact = options.lastIndexOf('compact') > options.lastIndexOf('indent')
    return JSON.stringify(result, null, compact ? 0 : 2)
}

const parseCommand = (options: CLIOptions): string => {
    try {
        const strictSyntax = options.options.includes('strict')
        const upgradeGPLVariants = options.options.includes('upgrade')
        const ast = parse(options.expression, { strictSyntax, upgradeGPLVariants })
        const result = {
            expression: ast,
            errors: validate(options.expression).errors
        }
        return formatJSON(result, options)
    } catch (error: any) {
        return formatJSON({ expression: undefined, errors: [error.message] }, options)
    }
}

const validateCommand = (options: CLIOptions): string => {
    return formatJSON(validate(options.expression), options)
}

const normalizeCommand = (options: CLIOptions): string => {
    return normalize(options.expression)
}

const mapOptionsToCommand = (options: CLIOptions): Function => {
    if (options.command === 'normalize') {
        return normalizeCommand
    } else if (options.command === 'validate') {
        return validateCommand
    } else {
        return parseCommand
    }
}

const cliRunner = (args: string[]) => {
    const cliOptions = parseCLIOptions(args)
    if (cliOptions.expression.trim().length === 0) {
        console.log(usage('spdx'))
    } else {
        const command = mapOptionsToCommand(cliOptions)
        console.log(command.call(command, cliOptions))
    }
}

function runCLI(): void {
    cliRunner(process.argv.slice(2) as string[])
}

runCLI()
